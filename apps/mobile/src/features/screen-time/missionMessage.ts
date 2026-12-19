/** 사용 알림 문구 (Figma 4. 알림: push-미션알림 / push-미션없음). 켜 둔 미션이 없으면 미션을 권하지 않는다 */
export const missionMessage = (nickname: string, hasMission: boolean) =>
  hasMission ? `${nickname}님, 잠깐 쉬어갈까요?` : `${nickname}님, 이제 그만`;
