import ExpoModulesCore
import FamilyControls
import SwiftUI

final class PauzAppLabelModel: ObservableObject {
  @Published var selection: FamilyActivitySelection?
  /// "icon" | "title"
  @Published var mode = "icon"
  /// icon: 한 변 길이, title: 글자 크기
  @Published var size = 24.0
  @Published var color = UIColor.white
}

struct PauzAppLabelContent: View {
  @ObservedObject var model: PauzAppLabelModel

  var body: some View {
    if let token = model.selection?.applicationTokens.first {
      if model.mode == "title" {
        Label(token)
          .labelStyle(.titleOnly)
          .font(.system(size: model.size, weight: .medium))
          .foregroundColor(Color(model.color))
          .lineLimit(1)
          .frame(maxWidth: .infinity, alignment: .leading)
      } else {
        // 시스템 Label 아이콘은 글자 크기를 따라 커진다
        Label(token)
          .labelStyle(.iconOnly)
          .font(.system(size: model.size * 0.8))
          .frame(width: model.size, height: model.size)
      }
    }
  }
}

/// 시스템이 그리는 앱 이름·아이콘. 앱은 이 값을 읽을 수 없고 화면에 보여 주기만 한다
class PauzAppLabelView: ExpoView {
  let model = PauzAppLabelModel()
  private lazy var host = UIHostingController(rootView: PauzAppLabelContent(model: model))

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    host.view.backgroundColor = .clear
    addSubview(host.view)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    host.view.frame = bounds
  }
}
