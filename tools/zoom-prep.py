"""Space Zoom image stack: Assets/ZoomDemo/Zoom2/Zoom_1..7 (1 = moon close, 7 = wide) -> public/assets/zoom/zoom-0..7.jpg.
Each image holds the previous one at 50 % in its centre (outpainting cascade). The page shows one whole level at a time,
so the sources are only resized to ZW×ZH (public/zoomcam.js). (The seam colour correction that older sets needed lives in
git history.)
Run: python3 tools/zoom-prep.py"""
import glob
from PIL import Image

SRC, DST, N, W, H = 'Assets/ZoomDemo/Zoom2/Zoom_%d.*', 'public/assets/zoom/zoom-%d.jpg', 8, 2048, 1152
L = [None] + [Image.open(glob.glob(SRC % i)[0]).convert('RGB').resize((W, H), Image.LANCZOS) for i in range(1, N)]
# ponytail: the set has no level 0 (128×, beyond the 100× limit) – level 1's centre upscaled keeps the stack 0..7
L[0] = L[1].crop((W // 4, H // 4, W * 3 // 4, H * 3 // 4)).resize((W, H), Image.LANCZOS)
for i, im in enumerate(L):
    im.save(DST % i, quality=88, optimize=True, progressive=True)
print('written', DST % 0, '…', DST % (N - 1))
