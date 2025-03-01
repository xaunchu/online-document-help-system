<template>
  <div style="height: 100%; width: 100%;" ref="reflayoutContributors"></div>
</template>
<script>
import {
  List as ListDHX,
  Layout as LayoutDHX,
  Tabbar as TabbarDHX,
  Grid as GridDHX,
  Toolbar as ToolbarDHX,
  Sidebar as SidebarDHX,
  Popup as PopupDHX,
  DataView as DataViewDHX,
  Form as FormDHX,
  confirm as ConfirmDHX,
  DataCollection,
  TreeCollection,
  ajax as AjaxDHX,
  message as MessageDHX,
  awaitRedraw as AwaitRedrawDHX,
  Pagination as PaginationDHX,
} from "dhx-suite-package";
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import $ from "jquery";
import { GStack, Helpers } from "../kinghelpers";

export default {
  name: "layoutContributors",
  data: () => ({
    options: {},
    // 0
    layoutContributors: null,
    // 1
    listContributors: null,
    datalistContributors: new DataCollection(),
    // 2
    toolbarContributor: null,
    datatoolbarContributor: new TreeCollection(),
    // 3
    vditorContributor: null,
  }),
  mounted() {
    const that = this;
    this.init(globalArgs);
    AwaitRedrawDHX().then(() => {
      that.reload();
    });
  },
  methods: {
    init(args = {}) {
      this.options = { ...this.options, ...args };
      this.layoutContributors_init({ ref: this.$refs.reflayoutContributors });
      return this.layoutContributors;
    },
    reload() {
      this.layoutContributors_reload();
    },
    // 0
    layoutContributors_init(args = {}) {
      this.layoutContributors_create(args.ref);
      this.layoutContributors_event();
      this.listContributors_init();
      this.toolbarContributor_init();
      this.vditorContributor_init();
      this.layoutContributors.getCell("listContributors").attach(this.listContributors);
      this.layoutContributors.getCell("toolbarContributor").attach(this.toolbarContributor);
      return this.layoutContributors;
    },
    layoutContributors_create(ref) {
      this.layoutContributors = new LayoutDHX(ref, {
        type: "line",
        cols: [
          {
            id: "listContributors",
          },
          {
            id: "colContributor",
            rows: [
              {
                id: "toolbarContributor",
                height: "content",
              },
              {
                id: "vditorContributor",
                padding: 10,
                css: "dhx_layout_cell_vditorContributor",
                html: `<div id="vditorContributor" style="width:100%;"></div>`,
              },
            ],
          },
        ],
      });
      if (this.options.device == "phone") {

      }
      return this.layoutContributors;
    },
    layoutContributors_event() {
      const that = this;
    },
    layoutContributors_reload() {
      // 1
      this.listContributors_reload(true);
      this.toolbarContributor_reload();
    },
    layoutContributors_reshape(isContributor = false) {
      switch (this.options.device) {
        case "phone":
          if (isContributor) {
            this.layoutContributors.getCell("listContributors").hide();
            this.layoutContributors.getCell("colContributor").show();
            this.layoutContributors.getCell("colContributor").config.width = "100%";
          } else {
            this.layoutContributors.getCell("listContributors").show();
            this.layoutContributors.getCell("listContributors").config.width = "100%";
            this.layoutContributors.getCell("colContributor").hide();
          }
          break;
        case "desktop":
        default:
          this.layoutContributors.getCell("toolbarContributor").hide();
          this.layoutContributors.getCell("listContributors").config.width = "30%";
          this.layoutContributors.getCell("colContributor").config.width = "70%";
      }
    },
    // 1.listContributors
    listContributors_init() {
      this.listContributors_create();
      this.listContributors_event();
      return this.listContributors;
    },
    listContributors_create() {
      const template = ({ title, year, subtitle, avatar }) => {
        return `
		<div class="dhx_list_template_a">
            <div class="dhx_list_template_a__avatar-elem">
                <div class="dhx_list_template_a__avatar" style="background-image: url(${avatar})"></div>
            </div>
            <div class="dhx_list_template_a__container-wrapper">
                <div class="dhx_list_template_a__body">
                    <span class="dhx_list_template_a__title">${title}</span>  【${year}】
                    <div class="dhx_list_template_a__description">${subtitle}</div>
                </div>
            </div>
        </div>
	`;
      };
      this.listContributors = new ListDHX(null, {
        css: "dhx_widget--bordered dhx_list_template_a_box",
        template: template,
        data: this.datalistContributors,
      });
      return this.listContributors;
    },
    listContributors_event() {
      const that = this;
      this.listContributors.events.on("afterSelect", articleid => {
        if (that.options.device == "phone") {
          that.layoutContributors_reshape(true);
        }
        that.vditorContributor_reload(articleid);
      });
    },
    listContributors_reload(sel = false) {
      const that = this;
      const title = "加载贡献人员列表";
      AjaxDHX.get("/Contributors/list", {
        clientsystemname: this.options.clientsystemname,
      }).then(res => {
        that.datalistContributors.removeAll();
        switch (res.type) {
          case "success":
            that.datalistContributors.parse(res.data.articles);
            if (
              that.options.articleid != undefined
              && res.data.articles.some(article => article.id === that.options.articleid)
            ) {
              if (that.options.device == "phone") {
                that.selectItems_listContributors([that.options.articleid]);
                that.layoutContributors_reshape(true);
              } else {
                that.layoutContributors_reshape();
              }
            } else {
              if (that.options.device != "phone") {
                that.selectDefaultItems_listContributors();
              }
              that.layoutContributors_reshape();
            }
            if (sel) that.selectDefaultItems_listContributors();
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX(`发生意外错误！(${err})`, title);
      });
    },
    listContributors_destroy() { },
    selectItems_listContributors(articleids) {
      Helpers.selectItems_list(this.listContributors, articleids);
    },
    selectDefaultItems_listContributors() {
      Helpers.selectDefaultItems_list(this.listContributors);
    },
    // 2.toolbarContributor
    toolbarContributor_init() {
      this.toolbarContributor_create();
      this.toolbarContributor_event();
      return this.toolbarContributor;
    },
    toolbarContributor_create() {
      this.toolbarContributor = new ToolbarDHX(null, {
        css: "dhx_widget--bg_white",
        data: this.datatoolbarContributor,
      });
      return this.toolbarContributor;
    },
    toolbarContributor_event() {
      const that = this;
      this.toolbarContributor.events.on("click", function (id, e) {
        switch (id) {
          case "back":
            that.listContributors.selection.remove();
            that.layoutContributors_reshape(false);
            break;
          case "refresh":
            break;
        }
      });
    },
    toolbarContributor_reload() {
      const mydata = [
        {
          id: "back",
          icon: "mdi mdi-format-list-bulleted",
          value: "返回列表",
        },
        {
          type: "spacer",
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新",
        },
      ];
      this.datatoolbarContributor.parse(mydata);
    },
    toolbarContributor_destroy() { },
    // 3.vditorContributor
    vditorContributor_init() {
      this.vditorContributor_create();
      this.vditorContributor_event();
    },
    vditorContributor_create() {
      this.layoutContributors.getCell("vditorContributor").attachHTML(`<div id="vditorContributor"></div>`);
    },
    vditorContributor_event() { },
    vditorContributor_reload(articleid) {
      AjaxDHX.get("/Contributors/article/action", {
        articleid: articleid,
      }).then(function (res) {
        switch (res.type) {
          case "success":
            const vditorContributor = document.getElementById("vditorContributor");
            {
              var content = res.data.content;
              const pattern0 = /\{\{IMAGE#(\d+)\}\}/gi;
              var needs = [];
              for (const match0 of content.matchAll(pattern0)) {
                needs.push({
                  id: match0[1],
                  str: match0[0],
                });
              }
              const pattern1 = /{{IMAGE#(\d+)#([a-z]+)}}/gi;
              for (const match1 of content.matchAll(pattern1)) {
                needs.push({
                  id: match1[1],
                  size: match1[2],
                  str: match1[0],
                });
              }
              if (needs.length > 0) {
                var title = "加载文章图片";
                $.ajax({
                  url: "/Contributors/article/images",
                  type: "POST",
                  async: false,
                  data: {
                    articleid: articleid,
                    needs: needs,
                    _token: Helpers.getCSRF(),
                  },
                  success: res => {
                    switch (res.type) {
                      case "success":
                        res.data.images.forEach(image => {
                          if (!image.url || !image.name) return;
                          content = content.replace(image.str, `<img src="${image.url}" alt="${image.name}" title="${image.name}" />`);
                        });
                        Helpers.messageX(res.msg, title);
                        break;
                      case "warning":
                        Helpers.messageX(res.msg, title);
                        break;
                      case "error":
                        Helpers.alertX(res.msg, title);
                        break;
                    }
                  },
                  error: err => {
                    Helpers.alertX("发生意外错误！(" + err + ")", title);
                  },
                });
              }
            }

            VditorPreview.preview(vditorContributor, content, {
              theme: {
                current: "light",
              },
              hljs: {
                style: "github",
                enable: true,
                lineNumber: true,
              },
              cdn: "/vditor",
            });
            break;
        }
      }).catch(function (err) {
        console.log(err);
      });

    },
    vditorContributor_destroy() { },
  },
};
</script>
<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "../../css/markdown/default.css";

.dhx_layout_cell_vditorContributor {
  overflow: auto;
}

.dhx_list_template_a_box .dhx_list-item {
  padding: 0;
}

.dhx_list_template_a {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-pack: justify;
  -ms-flex-pack: justify;
  justify-content: space-between;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  height: 120px;
}

.dhx_list_template_a__avatar-elem {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -webkit-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center;
  min-width: 110px;
  padding: 5px;
}

.dhx_list_template_a__avatar {
  height: 96px;
  width: 96px;
  border-radius: 50%;
  background: center center/cover no-repeat #f7f7f7;
}

.dhx_list_template_a__container-wrapper {
  width: 75%;
}

.dhx_list_template_a__body {
  width: 220px;
}

.dhx_list_template_a__title {
  font-weight: 500;
  white-space: nowrap;
  overflow-x: hidden;
  text-overflow: ellipsis;
}

.dhx_list_template_a__description {
  color: rgba(0, 0, 0, 0.5);
}

.dhx_list_template_a__button {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-pack: justify;
  -ms-flex-pack: justify;
  justify-content: space-between;
  padding: 0 12px;
  min-width: 74px;
  width: 74px;
}

.dhx_list_template_a__label {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
}

.dhx_list_template_a__label-icon {
  color: #0ab169;
  font-size: 16px;
  line-height: 16px;
  height: 16px;
  opacity: 0;
}

.dhx_list_template_a__label-icon.checked {
  opacity: 1;
}

.dhx_list_template_a__button-elem {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  height: 20px;
  width: 20px;
  padding: 0 2px;
  border-radius: 50%;
  border: 0;
  background: inherit;
  outline: 0;
  cursor: pointer;
}

.dhx_list_template_a__icon-small {
  color: rgba(0, 0, 0, 0.5);
  font-size: 16px;
  line-height: 16px;
  height: 16px;
}
</style>