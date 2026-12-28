/**
 * 브이하기 미션 페이지 (핸드오프 v.html). 손 인식(MediaPipe Hands)이 웹용이라 WebView로 띄운다.
 * 수치·문구는 원본과 같고, 신호를 앱으로 보내는 부분만 바꿨다.
 * 손 인식 파일은 앱에 들어 있고, 앱이 HandFiles.add로 넣어 주면 시작한다 (handFiles.ts).
 */
export const vPage = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <title>Pauz | 브이 미션</title>
    <style>
      /* Pauz design-system tokens — Figma ds, node 581:8104 */
      :root {
        --primary-500: #7933fb;
        --primary-400: #8352ff;
        --green-400: #41ca90;
        --green-500: #29af76;
        --gray-900: #171719;
        --gray-1000: #121213;
        --common-00: #fff;
        --common-100: #000;
        --font-family:
          'Spoqa Han Sans Neo', 'Apple SD Gothic Neo', -apple-system, BlinkMacSystemFont, 'Noto Sans KR',
          sans-serif;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        background: var(--gray-1000);
        display: grid;
        place-items: center;
        min-height: 100dvh;
        font-family: var(--font-family);
      }
      main {
        width: 100vw;
        height: 100dvh;
        position: relative;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--gray-900);
        color: white;
      }
      section {
        flex: 1;
        min-height: 0;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
      #live {
        overflow: hidden;
        background: var(--gray-900);
      }
      video,
      canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      video {
        transform: scaleX(-1);
      }
      canvas {
        pointer-events: none;
      }
      .guide {
        position: absolute;
        inset: 20% 9%;
        border: 2px solid #ffffff60;
        border-radius: 24px;
        pointer-events: none;
        transition: border-color 0.2s;
      }
      .guide.ok {
        border-color: var(--primary-400);
        box-shadow: 0 0 28px #7933fb33;
      }
      .hint {
        position: absolute;
        top: calc(var(--host-nav-height, 0px) + 24px);
        left: 12px;
        right: 12px;
        text-shadow: 0 1px 8px #000;
        font-size: 16px;
        line-height: 24px;
        letter-spacing: -0.16px;
        font-weight: 500;
      }
      .panel {
        position: absolute;
        bottom: 24px;
        left: 20px;
        right: 20px;
        background: #171719d6;
        backdrop-filter: blur(12px);
        border-radius: 16px;
        padding: 16px;
        display: grid;
        justify-items: center;
        gap: 10px;
      }
      .ring {
        width: 76px;
        height: 76px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: conic-gradient(var(--primary-500) var(--p, 0%), #ffffff30 0);
      }
      .ring span {
        display: grid;
        place-items: center;
        background: var(--gray-900);
        width: 64px;
        height: 64px;
        border-radius: 50%;
        font-size: 32px;
        line-height: 42px;
        letter-spacing: -0.32px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .small {
        font-size: 14px;
        line-height: 20px;
        letter-spacing: -0.14px;
        font-weight: 500;
        color: var(--common-00);
      }
      .guide.complete {
        border-color: var(--green-400);
        box-shadow: 0 0 28px #41ca9033;
      }
      .ring.complete {
        background: conic-gradient(var(--green-400) 100%, #ffffff30 0);
      }
      #error {
        position: absolute;
        inset: 0;
        background: var(--gray-1000);
        display: grid;
        place-content: center;
        padding: 28px;
        line-height: 1.6;
        z-index: 3;
      }
      #error[hidden] {
        display: none;
      }
      /* 완료되면 호스트의 완료 버튼 영역 위로 패널을 올림 */
      .panel {
        transition: bottom 1.5s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .panel.complete {
        bottom: calc(var(--host-completion-height, 0px) + 24px);
      }
      @media (prefers-reduced-motion: reduce) {
        .panel {
          transition: none;
        }
      }
    </style>
    <script>
      // 핸드오프 mission-bridge.js 대신 앱으로 바로 알린다
      (() => {
        let completed = false;
        const send = (type) => window.ReactNativeWebView?.postMessage(type);
        window.MissionBridge = {
          register() {},
          complete() { if (!completed) { completed = true; send('complete'); } },
          unavailable() { if (!completed) send('unavailable'); },
        };
      })();
    </script>
  </head>
  <body>
    <main id="app">
      <section id="live">
        <video id="video" autoplay muted playsinline></video><canvas id="canvas"></canvas>
        <div class="guide" id="guide"></div>
        <div class="hint" id="hint">카메라에 손을 보여주세요</div>
        <div class="panel" id="panel">
          <div class="small" id="status" aria-live="polite">카메라 준비 중</div>
          <div class="ring" id="ring"><span id="count">3.0</span></div>
          <div class="small" id="guideText">브이 자세를 3초간 유지해 주세요</div>
        </div>
        <div id="error" hidden></div>
      </section>
    </main>
    <script>
      const $ = (id) => document.getElementById(id),
        video = $('video'),
        canvas = $('canvas'),
        ctx = canvas.getContext('2d');
      let stream,
        model,
        run = 0,
        hold = null,
        last = 0,
        completed = false,
        ended = false;
      const duration = 3000;
      const edges = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [0, 5],
        [5, 6],
        [6, 7],
        [7, 8],
        [5, 9],
        [9, 10],
        [10, 11],
        [11, 12],
        [9, 13],
        [13, 14],
        [14, 15],
        [15, 16],
        [13, 17],
        [0, 17],
        [17, 18],
        [18, 19],
        [19, 20],
      ];
      function stop() {
        run++;
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
        }
        video.srcObject = null;
        hold = null;
        last = 0;
        if (model) {
          const old = model;
          model = null;
          Promise.resolve(old.close()).catch(() => {});
        }
      }
      // 마지막 카메라 장면을 캔버스에 남겨, 카메라를 꺼도 완료 화면이 유지되게 함
      function freeze(p) {
        draw(null, true);
        const w = canvas.clientWidth,
          h = canvas.clientHeight,
          s = Math.max(w / video.videoWidth, h / video.videoHeight),
          vw = video.videoWidth * s,
          vh = video.videoHeight * s;
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, (w - vw) / 2, (h - vh) / 2, vw, vh);
        ctx.restore();
        if (p) drawHand(p, true);
      }
      function complete(p) {
        if (completed) return;
        completed = true;
        freeze(p);
        $('status').textContent = '브이 인식 완료!';
        $('hint').textContent = '잘했어요!';
        $('guideText').hidden = true;
        $('panel').classList.add('complete');
        if (navigator.vibrate) navigator.vibrate(80);
        MissionBridge.complete();
      }
      function progress(ms, ok) {
        $('ring').style.setProperty('--p', Math.min((ms / duration) * 100, 100) + '%');
        $('count').textContent = (Math.max(0, duration - ms) / 1000).toFixed(1);
        $('guide').classList.toggle('ok', ok);
        $('guide').classList.toggle('complete', ms >= duration);
        $('ring').classList.toggle('complete', ms >= duration);
      }
      function dist(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      }
      function angle(a, b, c) {
        let u = [a.x - b.x, a.y - b.y, a.z - b.z],
          v = [c.x - b.x, c.y - b.y, c.z - b.z];
        return (
          (Math.acos(
            Math.max(
              -1,
              Math.min(
                1,
                u.reduce((s, x, i) => s + x * v[i], 0) / (Math.hypot(...u) * Math.hypot(...v) || 1),
              ),
            ),
          ) *
            180) /
          Math.PI
        );
      }
      function isV(p) {
        const extended = (i) =>
          angle(p[i], p[i + 1], p[i + 2]) > 150 &&
          angle(p[i + 1], p[i + 2], p[i + 3]) > 145 &&
          dist(p[i + 3], p[0]) > dist(p[i + 1], p[0]) * 1.13;
        const folded = (i) =>
          angle(p[i], p[i + 1], p[i + 2]) < 145 || dist(p[i + 3], p[0]) < dist(p[i + 1], p[0]) * 1.04;
        return (
          extended(5) &&
          extended(9) &&
          folded(13) &&
          folded(17) &&
          dist(p[8], p[12]) > dist(p[5], p[17]) * 0.24 &&
          dist(p[4], p[13]) < dist(p[0], p[9]) * 1.25
        );
      }
      function draw(p, ok) {
        let w = canvas.clientWidth,
          h = canvas.clientHeight;
        canvas.width = w * devicePixelRatio;
        canvas.height = h * devicePixelRatio;
        ctx.scale(devicePixelRatio, devicePixelRatio);
        if (p) drawHand(p, ok);
      }
      function drawHand(p, ok) {
        const w = canvas.clientWidth,
          h = canvas.clientHeight;
        let vw = video.videoWidth,
          vh = video.videoHeight,
          s = Math.max(w / vw, h / vh),
          ox = (w - vw * s) / 2,
          oy = (h - vh * s) / 2;
        const xy = (i) => [w - (p[i].x * vw * s + ox), p[i].y * vh * s + oy];
        ctx.strokeStyle = ok ? (completed ? '#41ca90' : '#8352ff') : '#ffffff';
        ctx.lineWidth = 2.5;
        for (const [a, b] of edges) {
          ctx.beginPath();
          ctx.moveTo(...xy(a));
          ctx.lineTo(...xy(b));
          ctx.stroke();
        }
        ctx.fillStyle = ok ? (completed ? '#41ca90' : '#8352ff') : '#fff';
        for (let i = 0; i < 21; i++) {
          ctx.beginPath();
          ctx.arc(...xy(i), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      async function start() {
        stop();
        completed = false;
        $('error').hidden = true;
        progress(0, false);
        $('status').textContent = '카메라 준비 중';
        $('hint').textContent = '카메라에 손을 보여주세요';
        const token = run;
        try {
          if (!navigator.mediaDevices?.getUserMedia)
            throw Error('카메라를 사용하려면 HTTPS 또는 localhost에서 열어주세요.');
          if (!window.Hands) throw Error('손 인식 모델을 불러오지 못했어요.');
          const camera = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
            audio: false,
          });
          if (token !== run) {
            camera.getTracks().forEach((t) => t.stop());
            return;
          }
          stream = camera;
          video.srcObject = stream;
          await video.play();
          if (token !== run) return;
          model = new Hands({
            locateFile: (f) => HandFiles.url(f),
          });
          model.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.65,
            minTrackingConfidence: 0.65,
          });
          model.onResults((r) => {
            if (token !== run || completed) return;
            const p = r.multiHandLandmarks?.[0],
              ok = !!p && isV(p),
              now = performance.now();
            draw(p, ok);
            if (ok) {
              if (hold === null || now - last > 350) hold = now;
              last = now;
              const elapsed = now - hold;
              progress(elapsed, true);
              $('status').textContent = '브이 인식 성공!';
              $('hint').textContent = '좋아요! 그대로 유지해 주세요';
              if (elapsed >= duration) complete(p);
            } else {
              hold = null;
              last = 0;
              progress(0, false);
              $('status').textContent = p ? '검지와 중지만 펴주세요' : '손을 찾고 있어요';
              $('hint').textContent = '카메라에 브이를 보여주세요';
            }
          });
          async function frame() {
            if (token !== run) return;
            try {
              await model.send({ image: video });
              if (completed) {
                if (token === run) stop(); // 완료 후 카메라와 모델 종료
                return;
              }
              if (token === run) requestAnimationFrame(frame);
            } catch (e) {
              if (token === run) fail(e);
            }
          }
          frame();
        } catch (e) {
          if (token === run) fail(e);
        }
      }
      function fail(e) {
        stop();
        $('error').hidden = false;
        $('error').textContent =
          e.name === 'NotAllowedError'
            ? '카메라 권한을 허용한 후 다시 시도해 주세요.'
            : e.message || '카메라를 시작하지 못했어요.';
        $('error').textContent += ' 새로고침하여 다시 시도해 주세요.';
        if (!ended) MissionBridge.unavailable(); // 호스트가 다른 미션으로 바꿈. 단독 실행 시에는 위 오류 문구 유지
      }
      window.addEventListener('pagehide', stop);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else if (window.Hands && !completed && !ended) start();
      });
      MissionBridge.register({
        setMuted() {}, // 소리 없음
        stop() {
          ended = true;
          if (stream && video.videoWidth) freeze(null); // 마지막 장면을 남기고 카메라 종료
          stop();
        },
      });
      // 앱이 손 인식 파일을 조각내어 보내면 이어 붙여 blob 주소로 만든다
      window.HandFiles = (() => {
        const parts = {},
          urls = {};
        return {
          add(name, type, base64, last) {
            const text = atob(base64),
              bytes = new Uint8Array(text.length);
            for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
            (parts[name] ||= []).push(bytes);
            if (!last) return;
            urls[name] = URL.createObjectURL(new Blob(parts[name], { type }));
            delete parts[name];
            if (name !== 'hands.js') return;
            const script = document.createElement('script');
            script.src = urls[name];
            script.onload = start;
            script.onerror = () => fail(Error('손 인식 모델을 불러오지 못했어요.'));
            document.body.appendChild(script);
          },
          url: (name) => urls[name] ?? name,
        };
      })();
      window.ReactNativeWebView?.postMessage('ready');
    </script>
  </body>
</html>
`;
