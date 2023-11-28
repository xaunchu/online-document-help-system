<template>
  <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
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
import { Helpers } from "../kinghelpers";
import { marked } from "marked";
import hljs from "highlight.js";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import "highlight.js/styles/atom-one-dark.css";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

marked.setOptions({
  renderer: new marked.Renderer(),
  highlight: function (code, lang) {
    const language = hljs.getLanguage(lang) ? lang : "bash";
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: "hljs language-", // highlight.js css expects a top-level 'hljs' class.
  pedantic: false,
  gfm: true,
  breaks: true,
  smartLists: true,
  smartypants: true,
});

function templateComments(item) {
  let template =
    "<div class='comment'><div class='comment-creator'>" +
    item.creator +
    "</div>" +
    "<span class='comment-content'>" +
    item.content +
    "</span>" +
    "<div class='comment-info'><span class='comment-time'>" +
    dayjs.unix(item.createtime).fromNow() +
    "</span>";
  if (item.reply_count > 0) {
    template +=
      "<span class='comment-nreplies' commentid=" +
      item.id +
      ">" +
      item.reply_count +
      "条回复>></span>";
  }
  template += "<span class='comment-button-right'>";
  if (item.isMine == 1) {
    template +=
      "<span class='comment-delete' commentid=" + item.id + ">删除</span>";
  }
  template +=
    "<span class='comment-reply' commentid=" +
    item.id +
    " creator=" +
    item.creator +
    ">回复</span></span>" +
    "</div>" +
    "</div>";
  return template;
}

export default {
  name: "layoutTopcontainer",
  data: () => ({
    clientsystemname: null,
    // 0
    layoutTopcontainer: null,
    // 1
    listContributors: null,
    datalistContributors: new DataCollection(),
  }),
  mounted() {
    this.init(globalClientsystemname);
  },
  methods: {
    // 2. htmlTheArticle
    init(clientsystemname) {
      this.clientsystemname = clientsystemname;
      this.layoutTopcontainer && this.layoutTopcontainer.destructor();
      this.layoutTopcontainer = this.layoutTopcontainer_create(
        this.$refs.reflayoutTopcontainer
      );
      this.layoutTopcontainer_event();
      this.layoutTopcontainer_reload();
      return this.layoutTopcontainer;
    },
    // 0
    layoutTopcontainer_create(ref) {
      var mylayout = new LayoutDHX(ref, {
        type: "wide",
        css: "dhx_layout-cell--no-border_bottom",
        cols: [
          {
            width: 350,
            rows: [
              {
                id: "listContributors",
                height: "100%",
              },
            ],
          },
          {
            rows: [
              {
                id: "htmlTheArticle",
                padding: 20,
              },
            ],
          },
        ],
      });

      return mylayout;
    },
    layoutTopcontainer_event() {
      var that = this;
    },
    layoutTopcontainer_reload() {
      // 1
      this.listContributors && this.listContributors.destructor();
      this.listContributors = this.listContributors_create();
      this.listContributors_event();
      this.listContributors_reload(true);
      this.layoutTopcontainer
        .getCell("listContributors")
        .attach(this.listContributors);
      // 2
    },
    // 1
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
      const mylist = new ListDHX(null, {
        css: "dhx_widget--bordered dhx_list_template_a_box",
        template: template,
        data: this.datalistContributors,
      });
      return mylist;
    },
    listContributors_event() {
      const that = this;
      this.listContributors.selection.events.on("afterSelect", function (id) {
        that.htmlTheArticle_reload(id);
      });
    },
    listContributors_reload(sel = false) {
      const that = this;
      const title = "加载贡献人员列表";
      AjaxDHX.get("/Contributors/list", {
        clientsystemname: this.clientsystemname,
      }).then(function (res) {
        switch (res.type) {
          case "success":
            that.datalistContributors.parse(res.data.articles);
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
      }).catch((e) => {
        Helpers.alertX("发生意外错误！", title);
      });
    },
    selectDefaultItems_listContributors() {
      Helpers.selectDefaultItems_list(this.listContributors);
    },
    // 2
    htmlTheArticle_create() { },
    htmlTheArticle_event() { },
    htmlTheArticle_reload(articleid) {
      const that = this;
      that.layoutTopcontainer.getCell("htmlTheArticle").attachHTML("");
      AjaxDHX.get("/Contributors/article", {
        articleid: articleid,
      }).then(function (res) {
        switch (res.type) {
          case "success":
            var html =
              `<div class='discovery'><div class='title'>` +
              marked.parse(res.data.title) +
              `</div><div class='lookup'>` +
              marked.parse(res.data.content) +
              `</div></div>`;
            var module = document.createElement("div");
            module.innerHTML = html;
            var blocks = module.querySelectorAll("pre code");
            blocks.forEach((block) => {
              hljs.highlightElement(block);
              block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
              block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(
                /\n/g,
                `</li><li class="hljs-line">`
              )}</li></ol>`;
            });
            that.layoutTopcontainer
              .getCell("htmlTheArticle")
              .attachHTML(module.innerHTML);
            // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
            AwaitRedrawDHX().then(function () {
              var module = document.getElementsByClassName("discovery")[0];
              var blocks = module.querySelectorAll("pre code");
              blocks.forEach((block) => {
                let copy = document.createElement("div");
                copy.classList.add("hljs-copy");
                copy.innerText = "复制";
                block.style.position = "relative";
                block.appendChild(copy);

              });
            });
            break;
        }
      })
        .catch(function (err) {
          console.log(err);
        });
    },
  },
};
</script>
<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "../../css/markdown/default.css";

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
  width: 180px;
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