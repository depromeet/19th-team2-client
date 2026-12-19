import ExpoModulesCore
import FamilyControls

/**
 iOS는 앱 이름·아이콘을 JS로 줄 수 없고, 시스템 앱 선택 화면은 여러 앱을 한 덩어리(FamilyActivitySelection)로 돌려준다.
 그래서 선택을 앱 하나씩으로 나누는 함수와, 앱 이름·아이콘을 시스템 Label로 그리는 뷰만 둔다.
 사용 시간·알림은 react-native-device-activity가 맡는다.
 */
public class PauzScreenTimeModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PauzScreenTime")

    /// react-native-device-activity와 같은 형식(base64 JSON)의 선택을 앱 하나짜리 선택 여러 개로 나눈다
    Function("splitSelection") { (selection: String) -> [String] in
      guard let decoded = PauzSelection.decode(selection) else { return [] }
      return decoded.applicationTokens.compactMap { token in
        var single = FamilyActivitySelection()
        single.applicationTokens = [token]
        return PauzSelection.encode(single)
      }
    }

    View(PauzAppLabelView.self) {
      Prop("selection") { (view: PauzAppLabelView, value: String) in
        view.model.selection = PauzSelection.decode(value)
      }
      Prop("mode") { (view: PauzAppLabelView, value: String) in
        view.model.mode = value
      }
      Prop("size") { (view: PauzAppLabelView, value: Double) in
        view.model.size = value
      }
      Prop("color") { (view: PauzAppLabelView, value: UIColor) in
        view.model.color = value
      }
    }
  }
}

enum PauzSelection {
  static func decode(_ value: String) -> FamilyActivitySelection? {
    guard let data = Data(base64Encoded: value) else { return nil }
    return try? JSONDecoder().decode(FamilyActivitySelection.self, from: data)
  }

  static func encode(_ selection: FamilyActivitySelection) -> String? {
    // 같은 앱이면 같은 문자열이 나와야 이미 고른 앱을 걸러낼 수 있어 키 순서를 고정한다
    let encoder = JSONEncoder()
    encoder.outputFormatting = .sortedKeys
    guard let data = try? encoder.encode(selection) else { return nil }
    return data.base64EncodedString()
  }
}
