package expo.modules.noteletagesignals

import com.google.android.gms.tasks.Tasks
import com.google.android.play.agesignals.AgeSignalsAccessRequest
import com.google.android.play.agesignals.AgeSignalsManagerFactory
import com.google.android.play.agesignals.AgeSignalsRequest
import com.google.android.play.agesignals.ApplicableAgeFeaturesRequest
import com.google.android.play.agesignals.model.AgeSignalsStatus
import com.google.android.play.agesignals.model.ApplicableAgeFeature
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.TimeUnit

class NoteletAgeSignalsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("NoteletAgeSignals")

    AsyncFunction("requestAgeBracket") {
      requestAgeBracket()
    }
  }

  private fun requestAgeBracket(): Map<String, Any?> {
    val context = appContext.reactContext ?: return result(false, null, "unavailable")
    val activity = appContext.currentActivity ?: return result(false, null, "unavailable")

    return try {
      val manager = AgeSignalsManagerFactory.create(context.applicationContext)
      val features = Tasks.await(
        manager.getApplicableAgeFeatures(ApplicableAgeFeaturesRequest.builder().build()),
        20,
        TimeUnit.SECONDS,
      )
      val mandatory = features.features()?.contains(ApplicableAgeFeature.MANDATORY_SHARING) == true
      if (!mandatory) {
        return result(false, null, "not_eligible")
      }

      val access = Tasks.await(
        manager.requestAgeSignalsAccess(
          AgeSignalsAccessRequest.builder().setActivity(activity).build(),
        ),
        30,
        TimeUnit.SECONDS,
      )

      when (access.ageSignalsStatus()) {
        AgeSignalsStatus.SHARED -> {
          val signals = Tasks.await(
            manager.checkAgeSignals(AgeSignalsRequest.builder().build()),
            20,
            TimeUnit.SECONDS,
          )
          val bracket = bracketFromBounds(signals.ageLower(), signals.ageUpper())
          result(true, bracket, if (bracket != null) "shared" else "not_shared")
        }
        AgeSignalsStatus.VERIFICATION_REQUIRED -> result(true, null, "verification_required")
        else -> result(true, null, "not_shared")
      }
    } catch (_: Exception) {
      result(false, null, "error")
    }
  }

  private fun bracketFromBounds(ageLower: Int?, ageUpper: Int?): String? {
    if (ageLower == null && ageUpper == null) {
      return null
    }
    val lower = ageLower ?: 0
    return when {
      lower >= 18 -> "18plus"
      lower >= 16 -> "16to17"
      lower >= 13 -> "13to15"
      else -> "under13"
    }
  }

  private fun result(requested: Boolean, bracket: String?, reason: String): Map<String, Any?> {
    return mapOf(
      "requested" to requested,
      "bracket" to bracket,
      "reason" to reason,
    )
  }
}
