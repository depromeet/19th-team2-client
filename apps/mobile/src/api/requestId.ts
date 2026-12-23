/**
 * 서버가 같은 요청을 두 번 처리하지 않도록 붙이는 UUID v4 (앱 제한 clientRequestId, 수행 기록 attemptId).
 * Hermes에는 crypto.randomUUID가 없고, 겹치지 않기만 하면 되는 키라 Math.random으로 만든다.
 */
export function newRequestId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    return (char === "x" ? random : (random & 0x3) | 0x8).toString(16);
  });
}
