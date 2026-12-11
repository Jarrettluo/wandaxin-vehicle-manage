#!/usr/bin/env python3
"""车管家后端接口冒烟测试"""
import json
import sys
import urllib.request
import urllib.error

BASE = "http://127.0.0.1:8099"
TOKEN = None


def call(method, path, body=None, token=True):
    url = BASE + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token and TOKEN:
        req.add_header("token", TOKEN)
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode())
        except Exception:
            return e.code, {}
    except Exception as e:
        return -1, {"error": str(e)}


def check(name, cond, detail=""):
    mark = "✅" if cond else "❌"
    print(f"{mark} {name}" + (f"  {detail}" if detail else ""))
    return cond


results = []

print("=" * 60)
print("车管家后端接口冒烟测试")
print("=" * 60)

# ---- 登录 ----
st, r = call("POST", "/user/login", {"username": "admin", "password": "admin123"}, token=False)
ok = st == 200 and r.get("code") == 200
results.append(check("登录 admin/admin123", ok, f"code={r.get('code')}"))
if ok:
    TOKEN = r["data"]["token"]
    d = r["data"]
    print(f"   公司={d.get('companyName')} 简称={d.get('companyAbbreviation')} companyId={d.get('companyId')}")

if not TOKEN:
    print("\n登录失败，后续测试跳过")
    sys.exit(1)

# ---- 错误密码 ----
st, r = call("POST", "/user/login", {"username": "admin", "password": "wrong"}, token=False)
results.append(check("错误密码被拒", r.get("code") != 200, f"code={r.get('code')} {r.get('message','')}"))

# ---- 公司 ----
st, r = call("GET", "/company/list/")
results.append(check("公司列表", r.get("code") == 200 and len(r.get("data", [])) > 0,
                     f"{len(r.get('data', []))} 条"))

st, r = call("GET", "/company/?companyId=1")
results.append(check("公司详情", r.get("code") == 200, str(r.get("data"))[:60]))

# ---- 车辆列表（空库）----
st, r = call("GET", "/vehicle/list?companyId=1&sellState=unsale")
results.append(check("车辆列表(未售)", r.get("code") == 200, f"{len(r.get('data', []))} 条"))

# ---- 新建车辆 ----
new_vehicle = {
    "companyId": 1,
    "vehiclePlate": "川A99099",
    "vehicleBrand": "宝马",
    "vehicleColor": "白色",
    "registrationDate": "2022-01-05",
    "purchaseDate": "2022-01-07",
    "purchasePrice": 3000,
    "vehicleNote": "冒烟测试车辆",
    "partners": [{"name": "礼拜", "price": 20}],
    "preparednesses": [{"repairItem": "清洗", "repairPrice": 100, "handlerName": "张三", "handleDate": "2022-01-08"}],
}
st, r = call("POST", "/vehicle", new_vehicle)
ok = r.get("code") == 200
results.append(check("新建车辆", ok, f"code={r.get('code')} {str(r.get('data'))[:80]}"))
vid = None
if isinstance(r.get("data"), dict):
    vid = r["data"].get("id")
elif isinstance(r.get("data"), int):
    vid = r["data"]
print(f"   新车辆 id={vid}")

# ---- 读取车辆 ----
if vid:
    st, r = call("GET", f"/vehicle/{vid}")
    ok = r.get("code") == 200
    results.append(check(f"读取车辆 {vid}", ok, str(r.get("data"))[:80]))

    # ---- 合伙人 ----
    st, r = call("GET", f"/partner/{vid}")
    results.append(check("查询合伙人", r.get("code") == 200, f"{len(r.get('data') or [])} 条"))

    # ---- 整备 ----
    st, r = call("GET", f"/preparedness/{vid}")
    results.append(check("查询整备", r.get("code") == 200, f"{len(r.get('data') or [])} 条"))

    # ---- 销售 ----
    st, r = call("POST", "/saleitem", {
        "vehicleId": vid, "companyId": 1, "salePrice": 5000,
        "commissionRate": 6, "selfProfit": 1000, "saleDate": "2026-12-12",
    })
    results.append(check("创建销售单", r.get("code") == 200, str(r.get("data"))[:60]))

    st, r = call("GET", f"/saleitem/{vid}")
    results.append(check("查询销售单", r.get("code") == 200, str(r.get("data"))[:80]))

# ---- 统计 ----
st, r = call("GET", "/statistics/?companyId=1&year=2026")
results.append(check("统计总览", r.get("code") == 200, str(r.get("data"))[:100]))

st, r = call("GET", "/statistics/fullYearStat?companyId=1&year=2026")
results.append(check("年度统计", r.get("code") == 200, str(r.get("data"))[:80]))

# ---- 整备项目字典 ----
st, r = call("GET", "/preparatoryItem/list?companyId=1")
results.append(check("整备项目字典", r.get("code") == 200, f"{len(r.get('data') or [])} 条"))

# ---- 用户 ----
st, r = call("GET", "/user/list/?companyId=1")
results.append(check("用户列表", r.get("code") == 200, f"{len(r.get('data') or [])} 条"))

# ---- 日志 ----
st, r = call("GET", "/log?companyId=1&userId=admin")
results.append(check("操作日志", r.get("code") == 200, f"{len(r.get('data') or [])} 条"))

# ---- 无 token ----
st, r = call("GET", "/vehicle/list?companyId=1&sellState=unsale", token=False)
results.append(check("无 token 被拦截", r.get("code") != 200, f"code={r.get('code')}"))

print("=" * 60)
ok_n = sum(1 for x in results if x)
print(f"结果：{ok_n}/{len(results)} 通过")
print("=" * 60)