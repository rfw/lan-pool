pub struct Locales {
    pub show: &'static str,
    pub about: &'static str,
    pub quit: &'static str,
}

pub const EN: Locales = Locales {
    show: "Show Window",
    about: "About",
    quit: "Quit",
};

pub const ZH: Locales = Locales {
    show: "显示窗口",
    about: "关于",
    quit: "退出",
};

pub fn get_locales(lang: String) -> Locales {
    if lang.starts_with("zh") {
        ZH
    } else {
        EN
    }
}
