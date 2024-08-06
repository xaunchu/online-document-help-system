import {
  ajax as AjaxDHX,
  alert as AlertDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  message as MessageDHX,
  Popup as PopupDHX,
  Sidebar as SidebarDHX,
  Toolbar as ToolbarDHX,
  TreeCollection
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

function LayoutAudits() {
  const o = ({
    options: {
      _initted: false,
    },

    // 0
    layoutAudits: null,
    // 1.Col1Row1
    toolbarArticles: null,
    datatoolbarArticles: new TreeCollection(),
    // 2.Col1Row2
    listArticles: null,
    datalistArticles: new DataCollection(),
    // 3.Col2 HtmlTheArticle
    vditorArticle: null,
    // 4.Col3Row1
    formArticle: null,
    // 5.Col3Row2
    listArtaudits: null,
    datalistArtaudits: new DataCollection(),

    frame() {
      return this.layoutAudits;
    },
    framename() {
      return "layoutAudits";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      //// 以下为引用模块初始化
      // this.oLayoutNavbar = LayoutNavbar();
      this.layoutAudits_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutAudits_reload();
    },
    destroy() {
      this.layoutAudits_destroy();
      this.options._initted = false;
    },

    //2.2
    siderbarAudit: null,
    popupArticleFeedback: null,
    layoutArticleFeedback: null,

    toolbarArticleFeedback: null,
    gridArticleFeedback: null,
    datagridArticleFeedback: new DataCollection(),

    formArticleFeedback: null,

    //0
    layoutAudits_init() {
      this.layoutAudits_create();
      this.layoutAudits_event();

      this.layoutAudits.getCell("toolbarArticles").attach(this.toolbarArticles_init());
      this.layoutAudits.getCell("listArticles").attach(this.listArticles_init());

      return this.layoutAudits;
    },
    layoutAudits_create() {
      this.layoutAudits = new LayoutDHX(null, {
        type: "none",
        cols: [
          {
            width: 512,
            header: "待审核文章列表",
            full: false,
            id: "colArticles",
            collapsable: true,
            rows: [
              {
                id: "toolbarArticles",
                height: "content",
              },
              {
                id: "listArticles",
              }
            ],
          },
          {
            cols: [
              {
                id: "htmlArticle",
                padding: 20,
              },
              {
                id: "siderbarAudit",
                width: "content",
              },
            ],
          },
        ],
      });
      return this.layoutAudits;
    },
    layoutAudits_event() {
      const that = this;
      this.layoutAudits.getCell("colArticles").events.on("afterCollapse", e => {
        that.layoutAudits.getCell("colArticles").config.full = true;
      });
      this.layoutAudits.getCell("colArticles").events.on("afterExpand", e => {
        that.layoutAudits.getCell("colArticles").config.full = false;
      });
    },
    layoutAudits_reload() {
      this.toolbarArticles_reload();
      this.listArticles_reload(true);
    },
    layoutAudits_destroy() {
      const that = this;
      this.toolbarArticles_destroy(), this.listArticles_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutAudits && (that.layoutAudits.destructor(), that.layoutAudits = null);
      });
    },
    // 1
    toolbarArticles_init() {
      this.toolbarArticles_create();
      this.toolbarArticles_event();

      return this.toolbarArticles;
    },
    toolbarArticles_create() {
      this.toolbarArticles = new ToolbarDHX(null, {
        data: this.datatoolbarArticles,
      });
      return this.toolbarArticles;
    },
    toolbarArticles_event() {
      const that = this;
      this.toolbarArticles.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.listArticles_reload();
            break;
        }
      });
      this.toolbarArticles.events.on("click", id => {
        switch (id) {
          case "applied":
          case "confirmed":
          case "reedited":
          case "rejected":
            that.listArticles.data.filter(
              {
                by: "status",
                match: id,
                compare: function (value, match, item) {
                  return value == id;
                },
              },
              {
                add: true,
                smartFilter: true,
              }
            );
            break;
          case "refresh":
            that.toolbarArticles.setState({ keywords: "" });
            that.listArticles_reload(true);
            break;
          case "collapse":
            that.layoutAudits.getCell("colArticles").toggle();
            break;
        }
      });
    },
    toolbarArticles_reload() {
      const mydata = [
        {
          id: "filter",
          icon: "mdi mdi-filter-outline",
          type: "selectButton",
          value: "文章状态",
          items: [
            { value: "审核中", id: "applied" },
            { value: "通过", id: "confirmed" },
            { value: "不通过", id: "rejected" },
            { value: "再编辑", id: "reedited" },
            { value: "清空", id: "Clear" },
          ]
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          width: 100,
          type: "input",
          icon: "dxi dxi-magnify",
          placeholder: "请输入关键字",
          tooltip: "通过关键字筛选"
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新",
        },
        {
          id: "collapse",
          type: "navItem",
          icon: "mdi mdi-chevron-left",
        },
      ];
      this.datatoolbarArticles.parse(mydata);
    },
    getKeywords_toolbarArticles() {
      return Helpers.getInputValue_toolbar(this.toolbarArticles, "keywords");
    },
    // 2
    listArticles_init() {
      this.listArticles_create();
      this.listArticles_event();

      return this.listArticles;
    },
    listArticles_create() {
      const that = this;
      this.listArticles = new ListDHX(null, {
        data: this.datalistArticles,
        template: item => {
          return item.title;
        },
      });
      return this.listArticles;
    },
    listArticles_event() {
      const that = this;
      this.listArticles.events.on("afterSelect", id => {
        that.articlePreview(that.listArticles, id); // id为文章id
      });
    },
    listArticles_reload(sel = false) {
      const that = this;
      const title = "加载审核文章列表";
      AjaxDHX.get("/audits/articles/dataset", {
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.listArticles.data.parse(res.data.articles);
            if (sel) that.selectDefaultItems_listArticles();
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
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    listArticles_destroy() {
      const that = this;
      this.datalistArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listArticles && (that.listArticles.destructor(), that.listArticles = null);
      });
    },
    selectDefaultItems_listArticles() {
      Helpers.selectDefaultItems_list(this.listArticles);
    },
    getSelectedIds_listArticles() {
      return Helpers.getSelectedIds_list(this.listArticles);
    },



    // 3
    htmlArticle_create() { },
    htmlArticle_event() { },
    htmlArticle_reload(articleid) {
      var that = this;
      that.layoutAudits.getCell("htmlArticle").attachHTML("")
      AjaxDHX.get("/AuditManager/HtmlArticle/action", {
        articleid: articleid
      }).then(res => {
        switch (res.type) {
          case "success":
            var barinfo = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
              "<tr>" +
              "<td><i class='mdi mdi-account'></i> " + res.data.creatorrealname + "</td>" +
              "<td><i class='mdi mdi-clock-time-three'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
              "<td><i class='mdi mdi-thumb-up'></i> " + res.data.likes + "</td>" +
              "<td><i class='mdi mdi-comment-quote'></i> " + res.data.cites + "</td>" +
              "<td><i class='mdi mdi-comment-text-multiple'></i> " + res.data.comments + "</td>" +
              "</tr></table></div>";
            var html = "<div class='discovery'><div class='title'>" + marked.parse(res.data.title) + "</div>" +
              "<div class='description'>" + marked.parse(barinfo) + "</div>" +
              "<div class='lookup'>" + marked.parse(res.data.content) + "</div></div>";
            // 添加行号（在attachHTML前）
            var module = document.createElement("div");
            module.innerHTML = html;
            var blocks = module.querySelectorAll('pre code');
            blocks.forEach((block) => {
              hljs.highlightElement(block);
              block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
              block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
            });
            that.layoutAudits.getCell("htmlArticle").attachHTML(module.innerHTML);
            // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
            AwaitRedrawDHX().then(function () {
              var module = document.getElementsByClassName("discovery")[0];
              var blocks = module.querySelectorAll('pre code');
              blocks.forEach((block) => {
                let copy = document.createElement('div')
                copy.classList.add('hljs-copy')
                copy.innerText = '复制'
                block.style.position = "relative";
                block.appendChild(copy)
                //添加点击事件
                copy.addEventListener('click', () => {
                  let textarea = document.createElement('textarea')
                  document.body.appendChild(textarea);
                  textarea.setAttribute('readonly', 'readonly')
                  textarea.value = block.innerText.substr(0, block.innerText.length - 2);
                  textarea.select();
                  navigator.clipboard.writeText(textarea.value)
                  copy.innerText = '复制成功'
                  document.body.removeChild(textarea);
                })
                //鼠标移入显示复制按钮
                block.addEventListener('mouseout', () => {
                  copy.innerText = '复制';
                  copy.style.display = "none";
                })
                block.addEventListener('mouseover', () => {
                  copy.style.display = "block"
                })
              });
            });
            break;
        }
      }).catch(function (err) {
        console.log(err);
      });
    },
    articlePreview(grid, id) {
      this.htmlArticle_reload(id)
      this.siderbarAudit_reload(id);
      this.cancelOtherSelect(grid)
    },
    cancelOtherSelect(object) {
      var objectList = [this.listArticles];
      objectList.forEach(element => {
        if (element != object) {
          if (element.selection.getCell() != undefined) {
            element.selection.removeCell()
          }
        }
      });
    },

    // 4.form
    // 5.list
    // a.UpsertArtaudit
    //2.2

    formArticleFeedback_create() {
      var that = this;
      var myform = new FormDHX(null, {
        height: 600,
        rows: [
          {
            id: "articleid",
            type: "input",
            value: "",
          },
          {
            id: "status",
            type: "input",
            value: ""
          },
          {
            id: "advice",
            type: "textarea",
            width: "100%",
            placeholder: "请填写您的意见与建议......",
            height: 200,
            value: ""
          },
          {
            id: "historyFeedbacks",
            type: "container",
            height: 300,
          },
          {
            id: "submitFeedback",
            type: "button",
            value: "提交",
            css: "commentsubmit_button",
            height: "100%",
          },
        ]
      });
      myform.getItem("articleid").hide();
      myform.getItem("status").hide();
      return myform;
    },
    formArticleFeedback_event() {
      var that = this;
      this.formArticleFeedback.getItem("submitFeedback").events.on("click", function (events) {
        that.feedbackSubmit();
      });
    },
    formArticleFeedback_reload() {
      var that = this;
      this.historyFeedback();
    },

    siderbarAudit_create() {
      var that = this;
      var mysidebar = new SidebarDHX(null, {
        collapsed: true,
        data: [
          {
            id: "confirm",
            value: "通过",
            icon: "dxi dxi-check"
          },
          {
            id: "reject",
            value: "驳回",
            icon: "dxi dxi-close"
          },
          {
            id: "withdraw",
            value: "撤回操作", // 改回applied
            icon: "dxi dxi-redo",
            css: "sidebar_count"
          },
          {
            id: "articleFeedback",
            value: "审核备注",
            icon: "dxi dxi-pencil",
          },
        ]
      });
      return mysidebar;
    },

    siderbarAudit_event() {
      var that = this;
      var myevents = this.siderbarAudit.events;
      myevents.on("click", function (id) {
        var articleid = that.getSelectedIds(that.listArticles);
        that.formArticleFeedback.getItem("status").setValue(id);
        that.formArticleFeedback.getItem("articleid").setValue(articleid);

        that.layoutArticleFeedback_reload()
        that.popupArticleFeedback.show(document.querySelector("[data-dhx-id=articleFeedback]"), {
          centering: true,
          auto: true,
          mode: "left",
          indent: 0
        });
        that.popupArticleFeedback.hide()
        AjaxDHX.post("/AuditManager/action", {
          criteria: id,
          articleid: articleid,
          _token: that.getCSRF()
        })
          .then(res => {
            // var articleid = that.siderbarAudit.data.getItem("articleid").value;
            // that.siderbarAudit_reload(articleid);
            switch (res.type) {
              case "success":
                that.listArticles_reload("");
                break;
            }
          });
      })
    },

    siderbarAudit_reload(articleid) {
      var that = this;
      //that.siderbarAudit.data.getItem("articleid").value = articleid;
    },
    popupArticleFeedback_create() {
      var mypopup = new PopupDHX({
        css: "dhx_widget--bordered",
      })
      return mypopup;
    },
    popupArticleFeedback_event() {

    },
    popupArticleFeedback_reload() {

    },
    layoutArticleFeedback_create() {
      var mylayout = new LayoutDHX(null, {
        type: "line",
        width: 400,
        height: 600,
        rows: [
          {
            id: "formArticleFeedback",
            height: "content",
          },
        ]
      })
      return mylayout;
    },
    layoutArticleFeedback_event() {

    },
    layoutArticleFeedback_reload() {
      this.formArticleFeedback = this.formArticleFeedback_create();
      this.formArticleFeedback_event();
      this.formArticleFeedback_reload();
      this.layoutArticleFeedback.getCell('formArticleFeedback').attach(this.formArticleFeedback);
    },
    toolbarArticleFeedback_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bg_white",
        navigationType: "pointer",
        data: [
          {
            id: "new",
            icon: "dxi dxi-plus",
            value: "编辑",
            count: 0,
            size: 'small'
          },
          {
            type: 'spacer'
          },
          {
            id: "delete",
            value: "清空",
            icon: "dxi dxi-delete",
            size: 'small'
          },
        ],
      });
      return mytoolbar;
    },
    toolbarArticleFeedback_event() {
      var that = this;
      var myevents = this.toolbarArticleFeedback.events;
      myevents.on("click", function (id) {
        if (id == "new") {

        } else {

        }
      })
    },
    toolbarArticleFeedback_reload() {

    },
    gridArticleFeedback_create() {
      var that = this;
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridArticleFeedback,
        columns: [
          {
            id: "name",
            header: [{ text: "关键字", align: "center" }],
            align: "left",
            sortable: false,
            autoWidth: true,
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridArticleFeedback_event() {

    },
    gridArticleFeedback_reload() {
      var that = this;
      var articleid = this.siderbarAudit.data.getItem("articleid").value;
      AjaxDHX.get("/gridArticleFeedback/action", { articleid: articleid })
        .then(res => {
          switch (res.type) {
            case "success":
              Helpers.messageX(res.msg);
              that.datagridArticleFeedback.parse(res.data)
              console.log(that.datagridArticleFeedback)
              break;
            case "warning":
              break;
            case "error":
              break;
          }
        })
    },
    feedbackSubmit() {
      var that = this;
      var content = this.formArticleFeedback.getItem("advice").getValue();
      // var articleid = this.formArticleFeedback.getItem("articleid").getValue();
      // var status = this.formArticleFeedback.getItem("status").getValue();
      var articleid = this.getSelectedIds(this.listArticles)[0];
      var status = "confirmed";

      AjaxDHX.post('/AuditManager/ArticleFeedback/action', {
        articleid: articleid,
        status: status,
        content: content,
        _token: that.getCSRF()
      }).then(res => {
        switch (res.type) {
          case 'success':
            Helpers.messageX("反馈成功");
            break;
          case 'warning':
            break;
        }
      })

    },
    historyFeedback() {
      var that = this;
      //var articleid = this.formArticleFeedback.getItem("articleid").getValue();
      var articleid = this.getSelectedIds(this.listArticles)[0];
      AjaxDHX.get("/AuditManager/HistoryFeedbacks/action", {
        articleid: articleid
      }).then(res => {
        var htmlcontent = "<ul";
        res.data.content.forEach(function (element) {
          htmlcontent += "<li>" + element.content + "      by" + element.creatorrealname + "       于" + element.createrealtime + "</li>";
        })
        htmlcontent += "</ul>";
        that.formArticleFeedback.getItem("historyFeedbacks").attachHTML(htmlcontent);
      });
    },
  });
  return o;
}

export {
  LayoutAudits
}