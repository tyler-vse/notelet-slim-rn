import ExpoModulesCore
import UIKit

#if canImport(DeclaredAgeRange)
import DeclaredAgeRange
#endif

public class NoteletAgeSignalsModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NoteletAgeSignals")

    AsyncFunction("requestAgeBracket") { () async -> [String: Any?] in
      await Self.requestAgeBracket(module: self)
    }
  }

  private static func requestAgeBracket(module: NoteletAgeSignalsModule) async -> [String: Any?] {
    #if canImport(DeclaredAgeRange)
    if #available(iOS 26.0, *) {
      return await requestDeclaredAgeRange(module: module)
    }
    #endif
    return result(requested: false, bracket: nil, reason: "unavailable")
  }

  #if canImport(DeclaredAgeRange)
  @available(iOS 26.0, *)
  private static func requestDeclaredAgeRange(module: NoteletAgeSignalsModule) async -> [String: Any?] {
    do {
      let eligible = try await AgeRangeService.shared.isEligibleForAgeFeatures
      guard eligible else {
        return result(requested: false, bracket: nil, reason: "not_eligible")
      }

      if #available(iOS 26.4, *) {
        let required = try await AgeRangeService.shared.requiredRegulatoryFeatures
        if !required.contains(.declaredAgeRangeRequired) {
          return result(requested: false, bracket: nil, reason: "not_eligible")
        }
      }

      guard let viewController = module.appContext?.utilities?.currentViewController() else {
        return result(requested: false, bracket: nil, reason: "unavailable")
      }

      let response = try await AgeRangeService.shared.requestAgeRange(
        ageGates: 13, 16, 18,
        in: viewController
      )

      switch response {
      case .sharing(let ageRange):
        let bracket = bracketFromBounds(
          lower: ageRange.lowerBound,
          upper: ageRange.upperBound
        )
        return result(
          requested: true,
          bracket: bracket,
          reason: bracket == nil ? "not_shared" : "shared"
        )
      case .declinedSharing:
        return result(requested: true, bracket: nil, reason: "not_shared")
      @unknown default:
        return result(requested: true, bracket: nil, reason: "not_shared")
      }
    } catch {
      return result(requested: false, bracket: nil, reason: "error")
    }
  }
  #endif

  private static func bracketFromBounds(lower: Int?, upper: Int?) -> String? {
    if lower == nil && upper == nil {
      return nil
    }
    if let upper, upper < 13 {
      return "under13"
    }
    let resolvedLower = lower ?? 0
    if resolvedLower >= 18 {
      return "18plus"
    }
    if resolvedLower >= 16 {
      return "16to17"
    }
    if resolvedLower >= 13 {
      return "13to15"
    }
    return "under13"
  }

  private static func result(requested: Bool, bracket: String?, reason: String) -> [String: Any?] {
    var payload: [String: Any?] = [
      "requested": requested,
      "reason": reason,
    ]
    payload["bracket"] = bracket
    return payload
  }
}
