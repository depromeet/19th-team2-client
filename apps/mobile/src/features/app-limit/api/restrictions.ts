import AsyncStorage from "@react-native-async-storage/async-storage";
import "@/api/client";
import {
  createAppRestriction,
  deleteAppRestriction,
  listAppRestrictions,
  updateAppRestriction,
} from "@/api/generated/sdk.gen";
import type {
  AppRestrictionResponse,
  UpdateAppRestrictionRequest,
} from "@/api/generated/types.gen";
import { newRequestId } from "@/api/requestId";
import { ApiError, unwrap, unwrapVoid } from "@/api/unwrap";
import type { AppLimit } from "@/features/settings/SettingsProvider";

type Day = AppRestrictionResponse["restrictedDays"][number];

// AppLimit.days는 0=일 ... 6=토
const DAYS: Day[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// "밤 12시~아침 8시 미션 쉬기"를 서버의 자유 사용 시간대로 보낸다
const QUIET_HOURS = { start: "00:00", end: "08:00" };
const MAX_INTERVAL_MINUTES = 1440;

const toRequest = (limit: AppLimit) => ({
  enabled: limit.enabled,
  intervalMinutes: Math.min(Math.max(1, limit.intervalMinutes), MAX_INTERVAL_MINUTES),
  restrictedDays: [...new Set(limit.days)].sort().map((day) => DAYS[day]),
  freeUsageWindow: limit.quietHours ? QUIET_HOURS : null,
});

const sameRestriction = (server: AppRestrictionResponse, limit: AppLimit) => {
  const wanted = toRequest(limit);
  return (
    server.enabled === wanted.enabled &&
    server.intervalMinutes === wanted.intervalMinutes &&
    [...server.restrictedDays].sort().join() === [...wanted.restrictedDays].sort().join() &&
    (server.freeUsageWindow != null) === limit.quietHours
  );
};

/**
 * 서버 앱 제한에는 어느 앱인지 적는 칸이 없어서, 앱과 서버 제한의 짝을 기기에 저장한다.
 * requestId는 만들기 요청을 보내기 전에 저장해 두어, 응답을 못 받고 다시 보내도 서버가 같은 제한을 돌려주게 한다.
 */
type Link = { requestId: string; restrictionId?: number };
type Links = Record<string, Link>;

const LINKS_KEY = "pauz.app-restrictions.v1";

async function loadLinks(): Promise<Links> {
  const raw = await AsyncStorage.getItem(LINKS_KEY).catch(() => null);
  return raw ? (JSON.parse(raw) as Links) : {};
}

const saveLinks = (links: Links) => AsyncStorage.setItem(LINKS_KEY, JSON.stringify(links));

/** 다른 계정으로 로그인하면 이전 계정의 제한 id를 쓰면 안 되므로 로그아웃·탈퇴 때 지운다 */
export const clearRestrictionLinks = () => AsyncStorage.removeItem(LINKS_KEY).catch(() => {});

const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;

/**
 * 기기의 앱 제한을 서버에 맞춰 넣는다. 네이티브 감시가 기기 설정으로 돌기 때문에 기기 값을 기준으로 삼는다.
 * 서버에 없는 앱은 만들고, 다른 값은 고치고, 기기에서 지운 앱은 서버에서도 지운다.
 */
async function pushRestrictions(limits: Record<string, AppLimit>): Promise<void> {
  const links = await loadLinks();
  const server = new Map((await unwrap(listAppRestrictions())).map((item) => [item.id, item]));

  for (const [appId, limit] of Object.entries(limits)) {
    // 요일이 없는 제한은 서버가 받지 않는다 (화면에서도 저장할 수 없다)
    if (limit.days.length === 0) continue;
    const link = links[appId];
    const current = link?.restrictionId !== undefined ? server.get(link.restrictionId) : undefined;
    if (current) {
      if (!sameRestriction(current, limit)) {
        const body: UpdateAppRestrictionRequest = toRequest(limit);
        await unwrap(updateAppRestriction({ path: { restrictionId: current.id }, body }));
      }
      continue;
    }
    // 아직 만들지 못했으면 같은 requestId로 다시 보낸다. 서버에서 지워졌으면 새로 만든다
    const requestId = link && link.restrictionId === undefined ? link.requestId : newRequestId();
    links[appId] = { requestId };
    await saveLinks(links);
    const created = await unwrap(
      createAppRestriction({ body: { clientRequestId: requestId, ...toRequest(limit) } }),
    );
    links[appId] = { requestId, restrictionId: created.id };
    await saveLinks(links);
  }

  for (const [appId, link] of Object.entries(links)) {
    if (limits[appId]) continue;
    if (link.restrictionId !== undefined && server.has(link.restrictionId)) {
      await unwrapVoid(deleteAppRestriction({ path: { restrictionId: link.restrictionId } })).catch(
        (error: unknown) => {
          if (!isNotFound(error)) throw error;
        },
      );
    }
    delete links[appId];
    await saveLinks(links);
  }
}

// 설정이 연달아 바뀌어도 동기화는 한 번에 하나씩, 마지막 값으로만 한 번 더 돈다
let running: Promise<void> | null = null;
let pending: Record<string, AppLimit> | null = null;

/** 앱 제한 동기화를 예약한다. 실패하면 다음에 설정이 바뀌거나 다시 연결될 때 다시 맞춘다 */
export function syncRestrictions(limits: Record<string, AppLimit>): Promise<void> {
  pending = limits;
  running ??= (async () => {
    try {
      while (pending) {
        const next = pending;
        pending = null;
        try {
          await pushRestrictions(next);
        } catch (error) {
          // 그사이 새 값이 들어왔으면 그 값으로 다시 맞춘다
          if (!pending) throw error;
        }
      }
    } finally {
      running = null;
    }
  })();
  return running;
}
