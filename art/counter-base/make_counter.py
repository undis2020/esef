"""카운터 배경 픽셀 아트 '기본 틀' 생성 스크립트 (320x180, 레이어별 PNG)."""
import math, random, sys, os
from PIL import Image, ImageDraw

W, H = 320, 180
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
random.seed(7)

# ---------------- 팔레트 ----------------
PAL = [
    # 우주
    ("space0", "05070f"), ("space1", "0b1020"), ("space2", "141c33"), ("space3", "1f2b4a"),
    ("star0", "ffffff"), ("star1", "c9d6ff"), ("star2", "7f8fb8"),
    # 행성 (척박한 지구형)
    ("pl0", "1c1614"), ("pl1", "3b2c26"), ("pl2", "5f4636"), ("pl3", "8a6a52"), ("pl4", "b89a7a"), ("pl5", "dcc6a2"),
    # 금속 (게이트·실내 공용)
    ("m0", "0e1015"), ("m1", "1a1d24"), ("m2", "2b2f39"), ("m3", "40454f"), ("m4", "5c6370"),
    ("m5", "808897"), ("m6", "a9b1bd"), ("m7", "dbe1e8"),
    # 강조색
    ("amber0", "3a2410"), ("amber1", "a8641c"), ("amber2", "e8a33a"), ("amber3", "ffd27a"),
    ("hazard", "d9a91f"), ("red", "c9412f"), ("navred", "ff5a3c"),
    ("paper", "e6e1d3"), ("paper2", "b9b3a4"),
    ("note", "f0dd6e"), ("note2", "c2ad43"),
    ("lamp", "eef4ff"), ("screen", "120f0b"),
    ("cup", "5b3f2b"), ("cup2", "8a6444"),
    ("leaf0", "2f4f2c"), ("leaf1", "4f7a3c"), ("leaf2", "7fa85a"),
]
C = {n: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for n, h in PAL}
CLEAR = (0, 0, 0, 0)

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def ramp_pick(ramp, v, x, y):
    """0~1 밝기를 색 단계로 바꾸되 4x4 디더링으로 단계 사이를 섞는다."""
    v = max(0.0, min(0.9999, v))
    f = v * (len(ramp) - 1)
    i = int(f)
    frac = f - i
    frac = max(0.0, min(1.0, (frac - 0.5) * 2.2 + 0.5))   # 디더링은 단계 경계 근처에서만
    if i + 1 < len(ramp) and frac > (BAYER[y % 4][x % 4] + 0.5) / 16:
        i += 1
    return C[ramp[i]]


def new():
    return Image.new("RGBA", (W, H), CLEAR)


# ---------------- 장면 기하 ----------------
# 한 점 투시, 소실점 (160, 68)
VPX, VPY = 160, 68
BACK = (40, 22, 280, 112)          # 안쪽 벽(창 있는 벽)
WIN = (64, 32, 256, 100)           # 창 안쪽(유리) 영역
WIN_CH = 6                         # 창 모서리 깎임
COUNTER_TOP = 130                  # 카운터 윗면이 시작하는 높이

# 게임 정보 칸 (x, y, w, h) - 320x180 기준
TERMINAL = (36, 92, 64, 34)
BOARD = (238, 20, 36, 20)
NOTE = (26, 140, 30, 24)
PERSON_X = 160


def win_poly(inset=0):
    x0, y0, x1, y1 = WIN[0] - inset, WIN[1] - inset, WIN[2] + inset - 1, WIN[3] + inset - 1
    c = WIN_CH + inset
    return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]


# ================= 1. 우주 =================
def layer_space():
    im = new()
    px = im.load()
    for y in range(H):
        for x in range(W):
            v = 0.15 + 0.85 * (1 - abs(y - 60) / 120)   # 가운데가 살짝 밝은 띠(은하수 느낌)
            v *= 0.55
            px[x, y] = ramp_pick(["space0", "space1", "space2", "space3"], v, x, y)
    # 행성: 화면 왼쪽 아래, 빛은 왼쪽 위에서
    cx, cy, R = 44, 214, 150
    L = (-0.55, -0.6, -0.58)
    ln = math.sqrt(sum(a * a for a in L)); L = tuple(a / ln for a in L)

    def noise(x, y):
        return (math.sin(x * 0.21 + math.sin(y * 0.13) * 2) + math.sin(y * 0.17 + x * 0.05) * 0.8
                + math.sin((x + y) * 0.41) * 0.35) / 2.2
    planet = set()
    for y in range(H):
        for x in range(W):
            dx, dy = (x + 0.5 - cx) / R, (y + 0.5 - cy) / R
            d2 = dx * dx + dy * dy
            if d2 > 1:
                continue
            planet.add((x, y))
            nz = -math.sqrt(1 - d2)
            lit = max(0.0, dx * L[0] + dy * L[1] + nz * L[2])
            v = 0.05 + 0.9 * lit ** 0.8 + noise(x, y) * 0.12 * (lit > 0.05)
            if d2 > 0.985 and lit > 0.1:       # 가장자리 밝은 테두리
                v += 0.15
            px[x, y] = ramp_pick(["pl0", "pl1", "pl2", "pl3", "pl4", "pl5"], v, x, y)
    # 밤 쪽의 돔 도시 불빛 몇 개
    for (x, y) in [(150, 96), (157, 101), (163, 108), (146, 104), (170, 112)]:
        if (x, y) in planet:
            px[x, y] = C["amber2"]
    # 별 (행성 위에는 안 찍음)
    for _ in range(260):
        x, y = random.randrange(W), random.randrange(H)
        if (x, y) in planet:
            continue
        px[x, y] = C[random.choice(["star2"] * 6 + ["star1"] * 3 + ["star0"])]
    for (x, y) in [(84, 40), (206, 88), (120, 50)]:   # 조금 큰 별
        if (x, y) in planet:
            continue
        px[x, y] = C["star0"]
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            px[x + ddx, y + ddy] = C["star2"]
    return im


# ================= 2. 게이트 =================
F = 230.0                                   # 초점거리(px). 가로 시야각 약 70도
SUN = (-0.55, -0.6, -0.58)
_n = math.sqrt(sum(a * a for a in SUN)); SUN = tuple(a / _n for a in SUN)
R_OUT, R_IN, LEN = 0.7, 0.5, 3.0            # km: 안지름 1km, 두께 200m, 1번 고리 길이 3km
AX = (0.36, -0.07, 1.0)
_n = math.sqrt(sum(a * a for a in AX)); AX = tuple(a / _n for a in AX)
DIST = 5.6                                  # km: 정거장에서 1번 고리 입구까지
SX, SY = 142, 68                            # 1번 고리 입구 중심이 보일 화면 위치


def v_sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
def v_add(a, b): return (a[0] + b[0], a[1] + b[1], a[2] + b[2])
def v_mul(a, s): return (a[0] * s, a[1] * s, a[2] * s)
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def norm(a):
    l = math.sqrt(dot(a, a)); return (a[0] / l, a[1] / l, a[2] / l)


C0 = ((SX - VPX) / F * DIST, (SY - VPY) / F * DIST, DIST)


def project(p):
    return (VPX + F * p[0] / p[2], VPY + F * p[1] / p[2])


def hit_tube(o, d):
    """속이 빈 원통(바깥 R_OUT, 안 R_IN, 길이 LEN)과 광선의 첫 교점."""
    best = None
    w = v_sub(o, C0)
    da, wa = dot(d, AX), dot(w, AX)
    dp = v_sub(d, v_mul(AX, da)); wp = v_sub(w, v_mul(AX, wa))
    A, B = dot(dp, dp), 2 * dot(dp, wp)
    for rho, outward in ((R_OUT, 1), (R_IN, -1)):
        Cc = dot(wp, wp) - rho * rho
        disc = B * B - 4 * A * Cc
        if A < 1e-12 or disc < 0:
            continue
        sq = math.sqrt(disc)
        for t in ((-B - sq) / (2 * A), (-B + sq) / (2 * A)):
            if t <= 1e-6:
                continue
            h = wa + t * da
            if 0 <= h <= LEN and (best is None or t < best[0]):
                p = v_add(o, v_mul(d, t))
                radial = v_sub(v_sub(p, C0), v_mul(AX, h))
                n = v_mul(norm(radial), outward)
                best = (t, n, h, "out" if outward > 0 else "in")
    for hcap, sign in ((0.0, -1), (LEN, 1)):
        if abs(da) < 1e-9:
            continue
        t = (hcap - wa) / da
        if t <= 1e-6:
            continue
        p = v_add(w, v_mul(d, t))
        radial = v_sub(p, v_mul(AX, hcap))
        r = math.sqrt(dot(radial, radial))
        if R_IN <= r <= R_OUT and (best is None or t < best[0]):
            best = (t, v_mul(AX, sign), hcap, "cap")
    return best


def layer_gate():
    im = new()
    px = im.load()
    # 먼 고리 2~6번: 일렬로 점처럼. (실제 거리 1000km 간격이면 모두 1픽셀 안에 겹치므로 간격을 과장)
    far = []
    for k, s in enumerate([18, 34, 52, 75, 105]):
        p = project(v_add(C0, v_mul(AX, LEN + s)))
        far.append((int(round(p[0])), int(round(p[1])), k))
    for x, y, k in far:
        col = ["m7", "m7", "m6", "m6", "m5"][k]
        px[x, y] = C[col]
        if k == 0:
            px[x + 1, y] = C["m5"]
    vp = project(v_add(C0, v_mul(AX, 1e6)))
    # 1번 고리 (광선 추적 후 디더링으로 픽셀화)
    ramp = ["m0", "m1", "m2", "m3", "m4", "m5", "m6", "m7"]
    for y in range(H):
        for x in range(W):
            d = norm(((x + 0.5 - VPX) / F, (y + 0.5 - VPY) / F, 1.0))
            hit = hit_tube((0, 0, 0), d)
            if not hit:
                continue
            t, n, h, kind = hit
            p = v_mul(d, t)
            if dot(n, d) > 0:
                n = v_mul(n, -1)
            diff = max(0.0, dot(n, SUN))
            # 그림자
            sp = v_add(p, v_mul(n, 1e-3))
            if diff > 0 and hit_tube(sp, SUN):
                diff = 0.0
            v = 0.2 + 0.8 * diff                # 0.2 = 행성에서 반사된 빛(약한 밝기)
            if kind == "in":
                v = 0.06 + 0.6 * diff          # 안쪽 벽은 어둡게
            # 바깥 표면 띠(구조 마디) 3km를 12마디로
            if kind in ("out", "in") and (h / LEN * 12) % 1 < 0.12:
                v -= 0.18
            if kind == "cap":
                v += 0.05
            px[x, y] = ramp_pick(ramp, v, x, y)
    # 입구 테두리의 항행등(빨강)
    for ang in (0.3, 1.9, 3.5, 5.1):
        u = norm((1, 0, -AX[0] / AX[2]))
        vv = norm((0, 1, -AX[1] / AX[2]))
        rr = (R_OUT + R_IN) / 2
        q = v_add(C0, v_add(v_mul(u, rr * math.cos(ang)), v_mul(vv, rr * math.sin(ang))))
        sx, sy = project(q)
        px[int(sx), int(sy)] = C["navred"]
    return im, far, vp


# ================= 3. 실내 =================
def layer_room():
    im = new()
    dr = ImageDraw.Draw(im)
    bx0, by0, bx1, by1 = BACK
    # 천장 / 좌우 벽 / 바닥 (투시)
    dr.polygon([(0, 0), (W, 0), (bx1, by0), (bx0, by0)], fill=C["m1"])
    dr.polygon([(0, 0), (bx0, by0), (bx0, by1), (0, 140)], fill=C["m2"])
    dr.polygon([(W, 0), (bx1, by0), (bx1, by1), (W, 140)], fill=C["m2"])
    dr.polygon([(bx0, by1), (bx1, by1), (W, 140), (0, 140)], fill=C["m3"])
    dr.rectangle([0, 140, W, H], fill=C["m3"])
    dr.rectangle(BACK, fill=C["m2"])
    # 천장 구조 보와 조명
    for x in (0, 64, 128, 192, 256, 320):
        ex = VPX + (x - VPX) * (by0 / VPY) * 0 + bx0 + (x / W) * (bx1 - bx0)
        dr.line([(x, 0), (ex, by0)], fill=C["m0"])
    for (yy, x0, x1) in [(4, 18, 54), (4, 266, 302), (13, 40, 66), (13, 254, 280)]:
        dr.rectangle([x0, yy, x1, yy + 1], fill=C["lamp"])
        dr.line([(x0, yy + 2), (x1, yy + 2)], fill=C["m4"])
    # 안쪽 벽 패널 선
    for x in (52, 268):
        dr.line([(x, by0 + 2), (x, by1 - 2)], fill=C["m1"])
    dr.line([(bx0, by0), (bx1, by0)], fill=C["m3"])
    # 창: 바깥 틀 → 안쪽 구멍
    dr.polygon(win_poly(4), fill=C["m4"])
    dr.polygon(win_poly(2), fill=C["m1"])
    dr.polygon(win_poly(0), fill=CLEAR)
    dr.line([(WIN[0] + WIN_CH, WIN[1] - 4), (WIN[2] - WIN_CH - 1, WIN[1] - 4)], fill=C["m5"])  # 윗틀 하이라이트
    # 왼쪽 벽: 포스터 2장(빈칸, 기울어진 벽)
    for (x0, x1) in [(4, 18), (22, 34)]:
        t0 = by0 * (x0 / bx0); t1 = by0 * (x1 / bx0)
        b0 = 140 - (140 - by1) * (x0 / bx0); b1 = 140 - (140 - by1) * (x1 / bx0)
        dr.polygon([(x0, t0 + 18), (x1, t1 + 18), (x1, b1 - 52), (x0, b0 - 52)], fill=C["m1"])
        dr.polygon([(x0 + 1, t0 + 20), (x1 - 1, t1 + 20), (x1 - 1, b1 - 54), (x0 + 1, b0 - 54)], fill=C["space3"] if x0 == 4 else C["paper2"])
    # 오른쪽 벽: 선반과 화분
    dr.polygon([(284, 74), (316, 72), (316, 75), (284, 77)], fill=C["m4"])
    dr.rectangle([296, 66, 304, 73], fill=C["m5"])
    for (x, y, c) in [(298, 62, "leaf1"), (300, 60, "leaf2"), (302, 63, "leaf1"), (296, 64, "leaf0"), (304, 65, "leaf0"), (300, 63, "leaf0")]:
        dr.rectangle([x, y, x + 1, y + 2], fill=C[c])
    # 오른쪽 벽 장비 캐비닛
    dr.polygon([(286, 84), (318, 82), (318, 134), (286, 126)], fill=C["m3"])
    dr.line([(286, 84), (318, 82)], fill=C["m5"])
    dr.rectangle([292, 92, 296, 94], fill=C["amber2"])
    # 바닥: 원근 줄눈 + 노란 대기선
    for x in range(-200, 521, 40):
        dr.line([(VPX + (x - VPX) * 0.0 + (bx0 + (x + 200) / 720 * (bx1 - bx0)), by1), (x, 140)], fill=C["m2"])
    for y in (116, 122, 130):
        dr.line([(0, y), (W, y)], fill=C["m2"])
    for i in range(0, W, 8):
        dr.line([(i, 124), (i + 3, 124)], fill=C["hazard"])
    # 대기줄 기둥과 줄
    posts = [(110, 104, 118), (134, 106, 121), (186, 106, 121), (210, 104, 118), (96, 109, 127), (224, 109, 127)]
    for (x, top, base) in posts:
        dr.line([(x, top), (x, base)], fill=C["m5"])
        dr.line([(x - 1, base), (x + 1, base)], fill=C["m6"])
        dr.point((x, top), fill=C["m7"])
    dr.line([(110, 106), (134, 108)], fill=C["m0"]); dr.line([(186, 108), (210, 106)], fill=C["m0"])
    dr.line([(96, 111), (110, 106)], fill=C["m0"]); dr.line([(210, 106), (224, 111)], fill=C["m0"])
    # 간판 (천장에 매달림, 글씨 칸은 비워 둠)
    for x in (112, 208):
        dr.line([(x, 0), (x, 4)], fill=C["m4"])
    dr.rectangle([100, 4, 220, 26], fill=C["m0"])
    dr.rectangle([102, 6, 218, 24], fill=C["m2"])
    dr.line([(102, 6), (218, 6)], fill=C["m4"])
    for i in range(0, 16, 4):                    # 오른쪽 노랑-검정 사선
        dr.polygon([(200 + i, 24), (204 + i, 6), (206 + i, 6), (202 + i, 24)], fill=C["hazard"])
    # 렌치 아이콘
    dr.line([(108, 21), (116, 13)], fill=C["m6"], width=2)
    dr.ellipse([114, 8, 121, 15], fill=C["m6"]); dr.rectangle([117, 8, 121, 11], fill=C["m2"])
    # 대기 번호판 (오른쪽 위, 화면 칸은 비워 둠)
    bx, byy, bw, bh = BOARD
    dr.line([(bx + 6, 0), (bx + 6, byy - 2)], fill=C["m4"]); dr.line([(bx + bw - 6, 0), (bx + bw - 6, byy - 2)], fill=C["m4"])
    dr.rectangle([bx - 2, byy - 2, bx + bw + 1, byy + bh + 1], fill=C["m1"])
    dr.rectangle([bx - 2, byy - 2, bx + bw + 1, byy - 2], fill=C["m4"])
    dr.rectangle([bx, byy, bx + bw - 1, byy + bh - 1], fill=C["screen"])
    return im


# ================= 4. 카운터 =================
def layer_counter():
    im = new()
    dr = ImageDraw.Draw(im)
    px = im.load()
    # 카운터 윗면 (가까울수록 살짝 밝게)
    for y in range(COUNTER_TOP, 168):
        v = 0.35 + 0.4 * (y - COUNTER_TOP) / (168 - COUNTER_TOP)
        for x in range(W):
            px[x, y] = ramp_pick(["m2", "m3", "m4", "m5"], v, x, y)
    dr.line([(0, COUNTER_TOP), (W, COUNTER_TOP)], fill=C["m6"])   # 뒤쪽 모서리 하이라이트
    dr.rectangle([0, 168, W, 169], fill=C["m6"])                 # 앞 모서리
    dr.rectangle([0, 170, W, H], fill=C["m1"])                   # 앞면
    for x in (126, 250):
        dr.line([(x, COUNTER_TOP + 1), (x, 167)], fill=C["m2"])  # 상판 이음매
    # 단말기 (화면 칸은 비워 둠)
    tx, ty, tw, th = TERMINAL
    dr.polygon([(tx - 6, ty - 6), (tx + tw + 5, ty - 6), (tx + tw + 8, ty + th + 6), (tx - 9, ty + th + 6)], fill=C["m3"])
    dr.line([(tx - 6, ty - 6), (tx + tw + 5, ty - 6)], fill=C["m5"])
    dr.rectangle([tx - 2, ty - 2, tx + tw + 1, ty + th + 1], fill=C["m1"])
    dr.rectangle([tx, ty, tx + tw - 1, ty + th - 1], fill=C["screen"])
    dr.line([(tx, ty + th - 1), (tx + tw - 1, ty + th - 1)], fill=C["amber0"])
    dr.rectangle([tx + tw // 2 - 8, ty + th + 6, tx + tw // 2 + 8, COUNTER_TOP + 6], fill=C["m2"])  # 받침
    dr.rectangle([tx + tw // 2 - 14, COUNTER_TOP + 5, tx + tw // 2 + 14, COUNTER_TOP + 8], fill=C["m4"])
    dr.point((tx + tw + 3, ty + th + 2), fill=C["amber2"])          # 전원 표시등
    # 펜꽂이
    dr.rectangle([6, 116, 20, 134], fill=C["m4"]); dr.line([(6, 116), (20, 116)], fill=C["m6"])
    for (x, top, c) in [(8, 106, "red"), (11, 104, "hazard"), (14, 108, "m6"), (17, 103, "m5")]:
        dr.line([(x, top), (x, 116)], fill=C[c])
    # 포스트잇 (글씨는 게임이 얹음)
    nx, ny, nw, nh = NOTE
    dr.rectangle([nx + 1, ny + 1, nx + nw, ny + nh], fill=C["m1"])   # 그림자
    dr.rectangle([nx, ny, nx + nw - 1, ny + nh - 1], fill=C["note"])
    dr.line([(nx, ny), (nx + nw - 1, ny)], fill=C["note2"])
    dr.point((nx + nw - 1, ny + nh - 1), fill=C["note2"])
    # 부품 트레이
    dr.rectangle([150, 136, 196, 152], fill=C["m5"])
    dr.rectangle([152, 138, 194, 150], fill=C["m3"])
    for (x, y) in [(156, 142), (163, 140), (170, 144), (178, 141), (185, 145), (159, 146)]:
        dr.ellipse([x, y, x + 4, y + 3], fill=C["m1"]); dr.point((x + 1, y), fill=C["m6"])
    # 커피컵 (행성 로고)
    dr.rectangle([232, 112, 246, 116], fill=C["m0"])
    dr.polygon([(233, 117), (245, 117), (244, 140), (234, 140)], fill=C["m1"])
    dr.rectangle([234, 132, 244, 140], fill=C["cup2"])
    dr.ellipse([236, 121, 242, 127], fill=C["m5"]); dr.line([(234, 125), (244, 123)], fill=C["m6"])
    # 드라이버
    dr.line([(200, 160), (214, 158)], fill=C["m6"])
    dr.rectangle([214, 156, 224, 159], fill=C["red"]); dr.line([(214, 156), (224, 156)], fill=C["navred"])
    # 측정기
    dr.rectangle([258, 147, 298, 160], fill=C["m1"])
    dr.rectangle([258, 147, 298, 147], fill=C["m4"])
    dr.rectangle([264, 150, 280, 156], fill=C["amber1"])
    dr.rectangle([286, 150, 294, 157], fill=C["hazard"])
    dr.point((290, 153), fill=C["m1"])
    # 안내판 (오른쪽, 글씨 칸 비움 + 금지 표시)
    dr.polygon([(268, 92), (316, 92), (316, 130), (268, 130)], fill=C["m4"])
    dr.rectangle([270, 94, 314, 128], fill=C["paper"])
    dr.ellipse([273, 98, 287, 112], outline=C["red"], width=2)
    dr.line([(276, 109), (284, 101)], fill=C["red"], width=2)
    for y in (100, 104, 108, 116, 120):
        dr.line([(291 if y < 112 else 274, y), (310, y)], fill=C["paper2"])
    dr.rectangle([266, 129, 318, 133], fill=C["m3"])
    return im


# ================= 5. 안내선 (그리지 말고 위치만 참고) =================
def layer_guide():
    im = new()
    dr = ImageDraw.Draw(im)
    cyan = (0, 255, 255, 110); mag = (255, 0, 200, 140); grn = (60, 255, 90, 140)

    def box(r, col):
        x, y, w, h = r
        dr.rectangle([x, y, x + w - 1, y + h - 1], fill=(col[0], col[1], col[2], 45), outline=col)
    box(TERMINAL, cyan); box(BOARD, cyan); box(NOTE, cyan)
    dr.rectangle([104, 8, 196, 22], outline=(255, 255, 0, 140))                    # 간판 글씨 자리
    dr.line([(0, COUNTER_TOP), (W, COUNTER_TOP)], fill=mag)                         # 손님이 가려지는 선
    dr.line([(PERSON_X, 40), (PERSON_X, COUNTER_TOP)], fill=mag)                     # 손님 서는 자리
    dr.ellipse([PERSON_X - 14, 62, PERSON_X + 14, 90], outline=(255, 0, 200, 90))   # 손님 머리 대략
    dr.polygon(win_poly(0), outline=grn)                                            # 창 영역
    return im


space = layer_space()
gate, far, vp = layer_gate()
room = layer_room()
counter = layer_counter()
guide = layer_guide()

layers = [("1_우주", space), ("2_게이트", gate), ("3_실내", room), ("4_카운터", counter), ("5_안내선", guide)]
for name, im in layers:
    im.save(os.path.join(OUT, f"{name}.png"))

full = Image.new("RGBA", (W, H), (0, 0, 0, 255))
for name, im in layers[:4]:
    full.alpha_composite(im)
full.save(os.path.join(OUT, "합친그림_320x180.png"))
full.resize((W * 4, H * 4), Image.NEAREST).save(os.path.join(OUT, "미리보기_4배.png"))
g = full.copy(); g.alpha_composite(guide)
g.resize((W * 4, H * 4), Image.NEAREST).save(os.path.join(OUT, "미리보기_안내선포함_4배.png"))

# 팔레트 (.gpl = GIMP 팔레트, Pixelorama·LibreSprite에서 열림)
with open(os.path.join(OUT, "카운터_팔레트.gpl"), "w") as f:
    f.write("GIMP Palette\nName: esef counter\nColumns: 8\n#\n")
    for n, h in PAL:
        r, gg, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        f.write(f"{r:3d} {gg:3d} {b:3d}\t{n}\n")
sw = Image.new("RGBA", (8 * 12, math.ceil(len(PAL) / 8) * 12), (0, 0, 0, 0))
sd = ImageDraw.Draw(sw)
for i, (n, h) in enumerate(PAL):
    sd.rectangle([(i % 8) * 12, (i // 8) * 12, (i % 8) * 12 + 11, (i // 8) * 12 + 11], fill=C[n])
sw.save(os.path.join(OUT, "카운터_팔레트.png"))
print("far rings", far, "vp", vp, "colors", len(PAL))
