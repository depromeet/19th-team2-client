import "@/api/client";
import {
  getActivityCounts,
  listMissions,
  recordAppStopAttempt,
  recordMissionAttempt,
} from "@/api/generated/sdk.gen";
import { newRequestId } from "@/api/requestId";
import { unwrap } from "@/api/unwrap";
import type { MissionType } from "@/features/mock/data";

/**
 * 서버가 아는 미션 id. 앱의 MissionType과 같은 문자열을 쓴다.
 * 서버 목록에 아직 없는 미션은 수행 기록을 보내지 않는다 (서버가 400으로 거절한다).
 */
export async function fetchKnownMissions(): Promise<ReadonlySet<string>> {
  return new Set((await unwrap(listMissions())).map((mission) => mission.missionId));
}

export type ActivityCounts = { missionCompleted: number; appStopped: number };

// 서버가 "오늘"을 사용자 시간대로 나눠 세므로 기기 시간대를 보낸다
const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Seoul";

export async function fetchActivityCounts(): Promise<ActivityCounts> {
  const counts = await unwrap(getActivityCounts({ query: { timeZone: timeZone() } }));
  return { missionCompleted: counts.missionCompletedCount, appStopped: counts.appStopSuccessCount };
}

/**
 * 미션 하나가 끝났을 때의 기록. 미션을 끝까지 했는지와, 끝에 앱을 멈추기로 했는지를 따로 남긴다.
 * attemptId가 있어 같은 기록을 다시 보내도 한 번만 센다.
 */
export async function recordMissionResult({
  type,
  completed,
  stopped,
  missionKnown,
}: {
  type: MissionType;
  completed: boolean;
  stopped: boolean;
  missionKnown: boolean;
}): Promise<void> {
  const occurredAt = new Date().toISOString();
  await Promise.all([
    missionKnown
      ? unwrap(
          recordMissionAttempt({
            body: { attemptId: newRequestId(), missionId: type, completed, occurredAt },
          }),
        )
      : null,
    unwrap(
      recordAppStopAttempt({
        body: { attemptId: newRequestId(), stopSelected: stopped, occurredAt },
      }),
    ),
  ]);
}
