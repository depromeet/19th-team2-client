import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; onError: () => void };

/** 미션을 그리다 실패하면 앱이 꺼지는 대신 알려 준다. 다시 시도할 때는 key를 바꿔 새로 만든다 */
export class MissionErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
