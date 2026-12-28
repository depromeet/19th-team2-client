import { defineConfig } from "@hey-api/openapi-ts";

// 서버 스웨거(https://api.pauz.cloud/swagger-ui/index.html)가 읽는 OpenAPI 스펙과 같은 주소다.
// .env.example을 복사하면 빈 값이 들어오므로 빈 문자열도 기본 주소로 바꾼다
const input = process.env.OPENAPI_URL || "https://api.pauz.cloud/v3/api-docs";

// springdoc이 메서드 이름으로 operationId를 만들어 login_1, list_2처럼 번호가 붙는다.
// 번호는 서버 컨트롤러 순서에 따라 바뀔 수 있어서, 서버가 operationId를 정해 줄 때까지 이름을 여기서 고정한다.
// 서버에 API가 새로 생기면 생성이 실패하므로 여기에 이름을 하나 추가한다.
const operationNames: Record<string, string> = {
  "post /api/v1/auth/login/kakao": "loginWithKakao",
  "post /api/v1/auth/login/apple": "loginWithApple",
  "post /api/v1/auth/temporary-login": "loginWithTemporaryCode",
  "post /api/v1/auth/reissue": "reissueToken",
  "post /api/v1/auth/logout": "logout",
  "delete /api/v1/me": "withdraw",
  "get /api/v1/me/profile": "getProfile",
  "post /api/v1/me/profile": "createProfile",
  "patch /api/v1/me/profile": "updateProfile",
  "post /api/v1/me/profile/avatar/uploads": "createAvatarUpload",
  "post /api/v1/me/profile/avatar/uploads/{uploadId}/complete": "completeAvatarUpload",
  "get /api/v1/profile-avatars": "listDefaultAvatars",
  "get /api/v1/me/app-restrictions": "listAppRestrictions",
  "post /api/v1/me/app-restrictions": "createAppRestriction",
  "patch /api/v1/me/app-restrictions/{restrictionId}": "updateAppRestriction",
  "delete /api/v1/me/app-restrictions/{restrictionId}": "deleteAppRestriction",
  "get /api/v1/missions": "listMissions",
  "get /api/v1/me/mission-settings": "getMissionSettings",
  "put /api/v1/me/mission-settings/{missionId}": "updateMissionSetting",
  "post /api/v1/me/mission-attempts": "recordMissionAttempt",
  "post /api/v1/me/app-stop-attempts": "recordAppStopAttempt",
  "get /api/v1/me/activity-counts": "getActivityCounts",
};

const HTTP_METHODS = new Set(["get", "post", "put", "patch", "delete"]);

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNullable = (schema: unknown): boolean => {
  if (!isObject(schema)) return false;
  if (Array.isArray(schema.type) && schema.type.includes("null")) return true;
  const variants = [schema.oneOf, schema.anyOf].flatMap((list) =>
    Array.isArray(list) ? list : [],
  );
  return variants.some((variant) => isObject(variant) && variant.type === "null");
};

const nameOperations = (spec: JsonObject) => {
  if (!isObject(spec.paths)) return;
  for (const [path, item] of Object.entries(spec.paths)) {
    if (!isObject(item)) continue;
    for (const [method, operation] of Object.entries(item)) {
      if (!HTTP_METHODS.has(method) || !isObject(operation)) continue;
      const name = operationNames[`${method} ${path}`];
      if (!name) throw new Error(`openapi-ts.config.ts에 함수 이름이 없어요: ${method} ${path}`);
      operation.operationId = name;
    }
  }
};

// Kotlin에서 null이 될 수 없는 응답 필드가 스펙에 required로 나오지 않아 생성 타입이 전부 선택 필드가 된다.
// 응답 스키마만 null이 아닌 필드를 required로 채운다. 요청 스키마는 서버 검증 규칙을 모르므로 건드리지 않는다.
const RESPONSE_SCHEMA = /Response$|^ApiResponse|^FreeUsageWindow$/;

const requireResponseFields = (spec: JsonObject) => {
  const schemas = isObject(spec.components) ? spec.components.schemas : undefined;
  if (!isObject(schemas)) return;
  for (const [name, schema] of Object.entries(schemas)) {
    if (!RESPONSE_SCHEMA.test(name) || !isObject(schema) || !isObject(schema.properties)) continue;
    schema.required = Object.entries(schema.properties)
      .filter(([, property]) => !isNullable(property))
      .map(([key]) => key);
  }
};

export default defineConfig({
  input,
  output: "src/api/generated",
  parser: {
    patch: {
      input: (spec) => {
        nameOperations(spec as unknown as JsonObject);
        requireResponseFields(spec as unknown as JsonObject);
      },
    },
  },
  plugins: ["@hey-api/client-fetch", "@hey-api/typescript", "@hey-api/sdk"],
});
