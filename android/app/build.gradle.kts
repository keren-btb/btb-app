plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "nz.co.btbescaperooms.widgets"
    compileSdk = 35

    defaultConfig {
        applicationId = "nz.co.btbescaperooms.widgets"
        minSdk = 26
        targetSdk = 35
        versionCode = 11
        versionName = "1.5.1"
    }

    // Signing: if a keystore is given (BTB_KEYSTORE_FILE etc.), release builds use it, so every
    // new version installs over the old one. Without it, use the debug build.
    val ksFile = System.getenv("BTB_KEYSTORE_FILE")
    signingConfigs {
        if (ksFile != null && file(ksFile).exists()) {
            create("btb") {
                storeFile = file(ksFile)
                storePassword = System.getenv("BTB_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("BTB_KEY_ALIAS")
                keyPassword = System.getenv("BTB_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (ksFile != null && file(ksFile).exists()) signingConfig = signingConfigs.getByName("btb")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
    testOptions { unitTests.isReturnDefaultValues = true }
    lint {
        abortOnError = false
        textReport = true
    }
}

dependencies {
    implementation("androidx.glance:glance-appwidget:1.1.1")
    implementation("androidx.work:work-runtime-ktx:2.9.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303") // the real JSON code, for tests off the phone
}
