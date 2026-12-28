// Puts the icon inside hobnob.exe.
fn main() {
    println!("cargo:rerun-if-changed=art/icon.ico");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        winresource::WindowsResource::new().set_icon("art/icon.ico").compile().expect("the icon should go in");
    }
}
