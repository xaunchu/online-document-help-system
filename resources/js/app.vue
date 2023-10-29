<template>
  <div style="height: auto; width: 100%" ref="reflayoutTopcontainer"></div>
</template>
<script>
import "default-passive-events";
import {
  ajax as AjaxDHX,
  message as MessageDHX,
  TreeCollection,
  Layout as LayoutDHX,
  Toolbar as ToolbarDHX,
  Tabbar as TabbarDHX,
} from "dhx-suite-package";
import { Helpers } from "./kinghelpers";
import { LayoutDiscoveryManager } from "./DiscoveryManager/LayoutDiscoveryManager";
import { layoutCategoriesManager } from "./CategoriesManager/layoutCategoriesManager";
import { layoutAuditManager } from "./AuditManager/layoutAuditManager";
import { TabbarMineManager } from "./MineManager/TabbarMineManager";
import { layoutDocsManager } from "./DocsManager/layoutDocsManager";

export default {
  name: "layoutTopcontainer",
  data: () => ({
    // 0
    layoutTopcontainer: null,
    // 1
    toolbarBrand: null,
    datatoolbarBrand: new TreeCollection(),
    // 2
    tabbarContainer: null,
  }),
  mounted() {
    this.init();
  },
  methods: {
    init() {
      // layoutTopcontainer
      this.layoutTopcontainer && this.layoutTopcontainer.destructor();
      this.layoutTopcontainer = this.layoutTopcontainer_create(
        this.$refs.reflayoutTopcontainer
      );
      this.layoutTopcontainer_event();
      this.layoutTopcontainer_reload();
    },
    layoutTopcontainer_create(ref) {
      var mylayout = new LayoutDHX(ref, {
        type: "line",
        rows: [
          {
            id: "toolbarBrand",
            height: "content",
          },
          {
            id: "tabbarContainer",
          },
        ],
      });
      return mylayout;
    },
    layoutTopcontainer_event() {},
    layoutTopcontainer_reload() {
      // toolbarBrand
      this.toolbarBrand && this.toolbarBrand.destructor();
      this.toolbarBrand = this.toolbarBrand_create();
      this.toolbarBrand_event();
      this.toolbarBrand_reload();
      this.layoutTopcontainer.getCell("toolbarBrand").attach(this.toolbarBrand);
      // // tabbarContainer
      this.tabbarContainer && this.tabbarContainer.destructor();
      this.tabbarContainer = this.tabbarContainer_create();
      this.tabbarContainer_event();
      this.tabbarContainer_reload();
      this.layoutTopcontainer
        .getCell("tabbarContainer")
        .attach(this.tabbarContainer);
    },
    toolbarBrand_create() {
      var mytoolbar = new ToolbarDHX(null, {
        data: this.datatoolbarBrand,
      });
      return mytoolbar;
    },
    toolbarBrand_event() {
      var that = this;
      this.toolbarBrand.events.on("click", function (id) {
        if (id != "orgid" && id.split("_")[0] == "orgid") {
          let org = that.datatoolbarBrand.getItem(id);
          that.datatoolbarBrand.update("orgid", {
            html: org.html,
            value: org.value,
          });
          AjaxDHX.get("/General/MenuItemOrganizations/default", {
            orgid: id,
          });
          that.tabbarContainer_reload(org.value);
          let html = that.datatoolbarBrand.getItem(id).html;
          that.datatoolbarBrand.update("orgid", { html: html });
        }
        switch (id) {
          case "xauth":
            if (that.datatoolbarBrand.getItem("realname").url) {
              window.location.href =
                that.datatoolbarBrand.getItem("realname").url;
            }
            break;
          case "header":
            window.location.href = "\\";
            break;
        }
      });
    },
    toolbarBrand_reload() {
      var that = this;
      var mydata = [
        {
          type: "title",
        },
        {
          type: "title",
          html: "<div style='font-size: 23px;font-weight: 500;'><a href='/'>在线文档帮助系统</a></div>",
          tooltip: "在线文档帮助系统",
        },
        {
          type: "spacer",
        },
        {
          id: "orgid",
          // type: "selectButton",
          value: 0,
          html: "请选择所在部门",
          view: "link",
          color: "secondary",
          type: "button",
        },
        {
          value: "",
          icon: "iconfont icon-dotsvertical",
          count: 15,
          id: "realname",
          items: [
            {
              value: "设置",
            },
            {
              value: "切换身份",
            },
            {
              value: "我的消息",
              count: 15,
            },
            {
              value: "前往认证系统",
              id: "xauth",
            },
          ],
        },
        {
          type: "title",
        },
      ];
      this.datatoolbarBrand.parse(mydata);
      AjaxDHX.get("/General/MenuItemOrganizations/action")
        .then(function (res) {
          switch (res.type) {
            case "error":
              Helpers.alertX(res.msg);
              break;
            case "success":
              // 必定非空
              res.data.organizations.forEach((organization, idx) => {
                that.datatoolbarBrand.add(
                  {
                    id: "orgid_" + organization.id,
                    type: "menuItem",
                    value: organization.id,
                    html: organization.orgname + " < " + organization.tagname,
                  }, // 菜单项
                  idx, // 部门在菜单项中的插入位置，按部门数据的顺序放置
                  "orgid" // 父控件ID
                );
              });
              // 定义第1个部门
              let selOrg =
                res.data.default &&
                that.datatoolbarBrand.exists(res.data.default)
                  ? that.datatoolbarBrand.getItem(res.data.default)
                  : that.datatoolbarBrand.getItem(
                      that.datatoolbarBrand.getId(0, "orgid")
                    );
              // 设置工具栏上显示的部门信息
              that.datatoolbarBrand.update("orgid", {
                html: selOrg.html,
                value: selOrg.value,
              });
              // 刷新整个Tab
              that.tabbarContainer_reload(selOrg.value);
              Helpers.messageX(res.msg);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
      AjaxDHX.get("/users/getinfo")
        .then(function (res) {
          switch (res.msgid) {
            case 200: //正常获取数据
              that.datatoolbarBrand.update("realname", {
                value: res.data.realname,
                url: res.data.url,
              });
              break;
            case 201:
              that.toolbarBrand.setState({
                realname: res.data.realname,
              });
              MessageDHX({
                text: res.msg,
                expire: 2000,
              });
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    tabbarContainer_create() {
      var mytabbar = new TabbarDHX(null, {
        mode: "top",
        tabAutoWidth: true,
        activeTab: "layoutDiscoveryManager",
        views: [
          { id: "layoutDiscoveryManager", tab: "发现" },
          { id: "layoutCategoriesManager", tab: "类别" },
          { id: "layoutAuditManager", tab: "审核" },
          { id: "tabbarMineManager", tab: "我的" },
          { id: "layoutDocsManager", tab: "帮助" },
          // {   id:"layoutAboutUs", tab: "关于我们" },
        ],
      });
      return mytabbar;
    },
    tabbarContainer_event() {},
    tabbarContainer_reload(orgid) {
      this.tabbarContainer
        .getCell("layoutDiscoveryManager")
        .attach(LayoutDiscoveryManager.init());
      this.tabbarContainer
        .getCell("layoutCategoriesManager")
        .attach(layoutCategoriesManager);
      this.tabbarContainer
        .getCell("layoutAuditManager")
        .attach(layoutAuditManager);
      this.tabbarContainer
        .getCell("tabbarMineManager")
        .attach(TabbarMineManager.init(orgid));
      this.tabbarContainer
        .getCell("layoutDocsManager")
        .attach(layoutDocsManager);
      // this.tabbarContainer.getCell("layoutAboutUs").attach(layoutAboutUs);
    },
  },
  beforeDestroy() {},
};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "../css/markdown/default.css";
.red {
  color: red;
}
.green {
  color: green;
}
.blue {
  color: blue;
}
.gray {
  color: gray;
}
</style>
