"""Optional end-to-end check with Python Playwright and Chromium."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(45000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.context.set_offline(True)
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_function("voices.length === 1")
    assert page.locator("#treePalette button[data-color]").count() == 6
    assert page.locator("#cam, #preview, #swipeMode, #moves, video").count() == 0

    # Presets update the live canvas state and the selected swatch.
    page.click('#treePalette button[data-color="#66d9ff"]')
    assert page.evaluate("({color: activeTreeColor, bg: treeBackdrop, picker: treeColorPicker.value, hex: treeColorHex.value})") == {
        "color": "#66d9ff", "bg": "#072336", "picker": "#66d9ff", "hex": "#66D9FF",
    }
    assert page.locator('#treePalette [aria-pressed="true"]').inner_text().strip() == "冰蓝"

    # A native color input and a free-form hex value both choose custom colors.
    page.locator("#treeColorPicker").evaluate("el => { el.value = '#7cff5c'; el.dispatchEvent(new Event('input', {bubbles: true})); }")
    assert page.evaluate("activeTreeColor === '#7cff5c' && treeColorHex.value === '#7CFF5C'")
    assert page.locator('#treePalette [aria-pressed="true"]').count() == 0
    page.fill("#treeColorHex", "#ff7a45")
    assert page.evaluate("activeTreeColor === '#ff7a45' && treeColorPicker.value === '#ff7a45'")
    custom_bg = page.evaluate("treeBackdrop")
    assert custom_bg != "#07352e" and custom_bg.startswith("#")

    # An incomplete value is flagged and, on leaving the field, reverts to the active color.
    page.fill("#treeColorHex", "#ff7")
    assert page.evaluate("activeTreeColor === '#ff7a45' && treeColorHex.getAttribute('aria-invalid') === 'true'")
    page.locator("#treeColorHex").press("Tab")
    assert page.evaluate("activeTreeColor === '#ff7a45' && treeColorHex.value === '#FF7A45' && treeColorHex.getAttribute('aria-invalid') === 'false'")
    page.fill("#phrase", "冬雪")
    with page.expect_download() as download:
        page.click("#makeGift")
    gift = Path(tmp) / "gift.html"
    download.value.save_as(gift)
    legacy = Path(tmp) / "legacy-gift.html"
    gift_text = gift.read_text(encoding="utf-8")
    assert '"treeColor":"#ff7a45"' in gift_text
    legacy.write_text(gift_text.replace('"treeColor":"#ff7a45",', ""), encoding="utf-8")
    page.goto(gift.as_uri())
    page.wait_for_function("voices.length === 1")
    assert page.locator("input, select, aside, #makeGift").count() == 0
    assert page.evaluate("({color: activeTreeColor, bg: treeBackdrop, configured: cfg.treeColor})") == {
        "color": "#ff7a45", "bg": custom_bg, "configured": "#ff7a45",
    }
    page.click("#sky")
    page.wait_for_function("mode === 1 && f > 0.9 && !secret")
    page.click("#reveal")
    page.wait_for_function("secret === '冬雪' && showStart >= 0 && audio.currentTime > 0")
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("#tree")
    page.wait_for_function("mode === 0 && !secret")
    # A gift exported before tree colors existed falls back to the original pine green.
    page.goto(legacy.as_uri())
    page.wait_for_function("voices.length === 1")
    assert page.evaluate("({color: activeTreeColor, bg: treeBackdrop, configured: cfg.treeColor})") == {
        "color": "#58ffb2", "bg": "#07352e", "configured": None,
    }
    assert not errors, errors
    browser.close()
    print("OK: 离线打开、预设与自定义树色、导出保留配色、观看页无手势控件、星河、音乐、藏名、礼花、竖屏回树")
