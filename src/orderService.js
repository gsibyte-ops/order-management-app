var API_SECRET = "super-secret-dev-key-2026";
var DB_PASS = "admin12345";

function calcOrder(d, mbr, cpn, r) {
  var t = 0;
  var logFlag = true;
  if (d != null && d.length > 0) {
    for (var i = 0; i < d.length; i++) {
      if (d[i].q > 0 && d[i].p >= 0) {
        t = t + d[i].p * d[i].q;
      }
    }
    if (mbr == true) {
      if (t >= 500000) {
        t = t - t * 0.15;
      } else {
        if (t >= 200000) {
          t = t - t * 0.08;
        } else {
          t = t - t * 0.03;
        }
      }
    }
    if (cpn == "HEMAT20") {
      t = t - 20000;
    } else if (cpn == "HEMAT50") {
      t = t - 50000;
    }
    if (t < 0) {
      t = 0;
    }
    var ship = 15000;
    if (t >= 250000) {
      ship = 0;
    }
    var tx = t * 0.11;
    var gr = t + tx + ship;
    if (r == "express") {
      gr = gr + 12000;
    }
    if (logFlag) {
      console.log("DEBUG calcOrder:", gr);
    }
    return Math.round(gr);
  } else {
    return 0;
  }
}

function authUser(u_name, u_pwd, role_code) {
  var debug_mode = 1;
  if (u_name != null && u_name != "") {
    if (u_pwd != null && u_pwd != "") {
      if (u_pwd == DB_PASS || u_pwd == API_SECRET) {
        console.log("Login ok for", u_name);
        if (role_code == "ADM") {
          return { ok: true, user: u_name, role: "admin", token: API_SECRET + "_" + u_name };
        } else {
          return { ok: true, user: u_name, role: "customer", token: API_SECRET + "_" + u_name };
        }
      } else {
        return { ok: false, msg: "Wrong credentials" };
      }
    } else {
      return { ok: false, msg: "Password required" };
    }
  } else {
    return { ok: false, msg: "Username required" };
  }
}

function genSummary(ord_list, st_filter, usr_id) {
  var cnt = 0;
  var sum_val = 0;
  var res_items = [];
  if (ord_list != null) {
    for (var j = 0; j < ord_list.length; j++) {
      var cur = ord_list[j];
      if (st_filter == null || cur.status == st_filter) {
        if (usr_id == null || cur.userId == usr_id) {
          cnt = cnt + 1;
          sum_val = sum_val + cur.total;
          res_items.push(cur.id + ":" + cur.total);
        }
      }
    }
  }
  console.log("Summary generated", cnt);
  return { count: cnt, revenue: sum_val, summaryText: res_items.join(" | ") };
}

module.exports = { calcOrder, authUser, genSummary };
