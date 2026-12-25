plugins {
    id("com.github.ben-manes.versions")
}

allprojects {
    repositories {
        mavenCentral()
        jcenter()
        mavenLocal()
    }

    apply(plugin = "java")
}

subprojects {
    group = "jgnash"
    version = "3.6.0"

    configure<JavaPluginExtension> {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}