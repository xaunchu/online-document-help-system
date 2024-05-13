import dayjs from "dayjs";
import {
  DataCollection,
  DataView as DataViewDHX,
  Form as FormDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  Toolbar as ToolbarDHX,
  Window as WindowDHX,
  alert as AlertDHX,
  message as MessageDHX,
  ajax as AjaxDHX,
  i18n as i18nDHX
} from "dhx-suite-package";
import { marked } from 'marked';
import hljs from "highlight.js";
import { Helpers } from "../../../kinghelpers";
import { TreeCollection } from "dhx-suite-package";
import $ from "jquery";
marked.setOptions({
  renderer: new marked.Renderer(),
  highlight: function (code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'bash';
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: 'hljs language-', // highlight.js css expects a top-level 'hljs' class.
  pedantic: false,
  gfm: true,
  breaks: true,
  smartLists: true,
  smartypants: true,
});



const WindowUpsertArticle = ({
  orgid: null,
  father: null,
  articleid: 0,
  mediaurl: null,
  // 00
  windowUpsertArticle: null, // 外层窗口
  // 0
  layoutUpsertArticle: null,
  // 1.formArticle
  formArticle: null,
  // 2.toolbarAttachments
  toolbarAttachments: null,
  datatoolbarAttachments: new TreeCollection(),
  // 3.dataviewAttachments
  dataviewAttachments: null,
  datadataviewAttachments: new DataCollection(),
  // 4.toolbarTheArticle
  toolbarTheArticle: null,
  datatoolbarTheArticle: new TreeCollection(),
  // 5.htmlTheArticle

  // 6.InsertArticle
  // 7.ModifyArticle
  init(orgid, articleid, mediaurl, father) {
    this.orgid = orgid;
    this.articleid = articleid;
    this.mediaurl = mediaurl;
    this.father = father;
    //
    return this.windowUpsertArticle_init();
  },
  // 00
  windowUpsertArticle_init() {
    this.windowUpsertArticle_destroy();
    this.windowUpsertArticle = this.windowUpsertArticle_create();
    this.windowUpsertArticle_event();
    this.windowUpsertArticle_reload();
    return this.windowUpsertArticle;
  },
  windowUpsertArticle_create() {
    var mywindow = new WindowDHX({
      title: "新建/编辑文章",
      closable: true,
      modal: true,
    });
    mywindow.header.data.add({
      type: "button",
      value: "保存",
      size: "medium",
      icon: "mdi mdi-content-save",
      id: "ok",
      circle: true,
    }, 2);
    mywindow.header.data.add({ type: "spacer" }, 3);
    mywindow.setFullScreen();
    return mywindow;
  },
  windowUpsertArticle_event() {
    let that = this;
    this.windowUpsertArticle.header.events.on("click", function (id) {
      switch (id) {
        case "ok":
          if (that.articleid != 0) {
            that.ModifyArticle();
          } else {
            that.InsertArticle();
          }
      }
    });
  },
  windowUpsertArticle_reload() {
    this.windowUpsertArticle.attach(this.layoutUpsertArticle_init());
  },
  windowUpsertArticle_destroy() {
    this.layoutUpsertArticle_destroy();
    this.windowUpsertArticle && (
      // this.windowUpsertArticle.destructor(),
      this.windowUpsertArticle = null
    );
  },
  // 0
  layoutUpsertArticle_init() {
    this.layoutUpsertArticle_destroy();
    this.layoutUpsertArticle = this.layoutUpsertArticle_create();
    this.layoutUpsertArticle_event();
    this.layoutUpsertArticle_reload();
    return this.layoutUpsertArticle;
  },
  layoutUpsertArticle_create() {
    var mylayout = new LayoutDHX(null, {
      type: "none",
      cols: [
        {
          id: "formArticle",
          align: "start",
        },
        {
          id: "colAttachments",
          header: "附件列表",
          full: false,
          width: 800,
          collapsable: true,
          hidden: true,
          rows: [
            {
              id: "toolbarAttachments",
              height: "content",
            },
            {
              id: "dataviewAttachments",
            },
          ],
        },
        {
          id: "colTheArticle",
          header: "预览",
          full: false,
          width: 800,
          resizable: true,
          collapsable: true,
          rows: [
            {
              id: "toolbarTheArticle",
              height: "content",
            },
            {
              id: "htmlTheArticle",
              padding: "0 10px",
            }
          ],
        },
      ],
    });
    return mylayout;
  },
  layoutUpsertArticle_event() {
    let that = this;
    this.layoutUpsertArticle.getCell("colAttachments").events.on("afterCollapse", function (e) {
      that.layoutUpsertArticle.getCell("colAttachments").config.full = true;
    });
    this.layoutUpsertArticle.getCell("colAttachments").events.on("afterExpand", function (e) {
      that.layoutUpsertArticle.getCell("colAttachments").config.full = false;
    });
    this.layoutUpsertArticle.getCell("colTheArticle").events.on("afterCollapse", function (e) {
      that.layoutUpsertArticle.getCell("colTheArticle").config.full = true;
    });
    this.layoutUpsertArticle.getCell("colTheArticle").events.on("afterExpand", function (e) {
      that.layoutUpsertArticle.getCell("colTheArticle").config.full = false;
    });

  },
  layoutUpsertArticle_reload() {
    // 1.formArticle
    this.layoutUpsertArticle.getCell("formArticle").attach(this.formArticle_init());
    // 2.toolbarAttachments
    this.toolbarAttachments && this.toolbarAttachments.destructor();
    this.toolbarAttachments = this.toolbarAttachments_create();
    this.toolbarAttachments_event();
    this.toolbarAttachments_reload();
    this.layoutUpsertArticle
      .getCell("toolbarAttachments")
      .attach(this.toolbarAttachments);
    // 3.dataviewAttachments
    this.dataviewAttachments && this.dataviewAttachments.destructor();
    this.dataviewAttachments = this.dataviewAttachments_create();
    this.dataviewAttachments_event();
    this.dataviewAttachments_reload();
    this.layoutUpsertArticle
      .getCell("dataviewAttachments")
      .attach(this.dataviewAttachments);
    // 4.toolbarArticle
    this.toolbarTheArticle && this.toolbarTheArticle.destructor();
    this.toolbarTheArticle = this.toolbarTheArticle_create();
    this.toolbarTheArticle_event();
    this.toolbarTheArticle_reload();
    this.layoutUpsertArticle
      .getCell("toolbarTheArticle")
      .attach(this.toolbarTheArticle);
    // 5.htmlTheArticle
  },
  layoutUpsertArticle_destroy() {

  },
  // 1
  formArticle_init() {
    this.formArticle_destroy();
    this.formArticle = this.formArticle_create();
    this.formArticle_event();
    this.formArticle_reload();
    return this.formArticle;
  },
  formArticle_create() {
    var zh_cn = {
      simpleVaultText: "上传图片或视频",
      simpleVaultLabel: "上传文件"
    };
    i18nDHX.setLocale("form", zh_cn);
    var myform = new FormDHX(null, {
      rows: [
        {
          name: "attachments",
          type: "simpleVault",
          hidden: true,
          css: "bg_white",
          label: "上传文件帮助：",
          helpMessage: "上传图片或视频，单击右侧列表复制链接，把它粘贴在文本框需要的位置即可",
          singleRequest: true,
          autosend: true,
          target: "/MineManager/MineArticles/UploadAttachments/action",

        },
        {
          name: "title",
          type: "input",
        },
        {
          name: "content",
          css: "textareaEditor",
          type: "textarea",
          placeholder: "在此开始...",
          height: "90%",
        },
      ],
    });
    return myform;
  },
  formArticle_event() {
    let that = this;
    this.formArticle.getItem("title").events.on("change", title => {
      that.htmlTheArticle_reload(title, that.formArticle.getItem("content").getValue());
    });

    this.formArticle.getItem("content").events.on("change", function (content) {
      that.htmlTheArticle_reload(that.formArticle.getItem("title").getValue(), content);
    });
    this.formArticle.getItem("attachments").events.on("beforeUploadFile", function (file, value) {
      that.formArticle.getItem("attachments").setProperties({
        params: {
          _token: Helpers.getCSRF(),
          articleid: that.articleid,
        },
      });
      return true;
    });
    this.formArticle.getItem("attachments").events.on("uploadFile", function (file, value, res) {
      let title = "上传附件";
      switch (res.type) {
        case "success":
          res.data.attachments.forEach(attachment => {
            attachment.url = that.mediaurl;
            that.datadataviewAttachments.add(attachment, 0);
          });
          that.formArticle.getItem("attachments").clear();
          Helpers.messageX(res.msg, title);
          break;
        case "warning":
          Helpers.messageX(res.msg, title);
          break;
        case "error":
          Helpers.alertX(res.msg, title);
          break;
      }
    });
  },
  formArticle_reload() {
    let that = this;
    if (this.articleid == 0) {
      return;
    }
    let title = "加载文章信息！";
    AjaxDHX.get("/MineManager/MineArticles/ModifyArticle/form", {
      orgid: this.orgid,
      articleid: this.articleid,
    }).then(function (res) {
      switch (res.type) {
        case "success":
          that.formArticle.getItem("title").setValue(res.data.article.title);
          that.formArticle.getItem("content").setValue(res.data.article.content);
          that.htmlTheArticle_reload(res.data.article.title, res.data.article.content);
          Helpers.messageX(res.msg, title);
          break;
        case "warning":
          Helpers.alertX(res.msg, title);
          break;
        case "error":
          Helpers.alertX(res.msg, title);
          break;
      }
    }).catch(e => {
      Helpers.alertX("发生意外错误！", title);
    });
  },
  formArticle_destroy() {
    this.formArticle && (this.formArticle.destructor(), this.formArticle = null);
  },
  // 2.toolbarAttachments
  toolbarAttachments_create() {
    var mytoolbar = new ToolbarDHX(null, {
      data: this.datatoolbarAttachments,
    });
    return mytoolbar;
  },
  toolbarAttachments_event() {
    let that = this;
    this.toolbarAttachments.events.on("click", function (id, e) {
      switch (id) {
        case "Article":
          that.layoutUpsertArticle.getCell("colAttachments").hide();
          that.layoutUpsertArticle.getCell("colTheArticle").show();
          that.toolbarAttachments.setState({ Article: false, Attachments: true });
          break;
        case "upload":
          that.formArticle.getItem("attachments").selectFile();
          break;
        case "copy100":
          that.clipboardItems(100);
          break;
        case "copy75":
          that.clipboardItems(75);
          break;
        case "copy50":
          that.clipboardItems(50);
          break;
        case "copy25":
          that.clipboardItems(25);
          break;
        case "value_asc":
        case "value_desc":
        case "createtime_asc":
        case "createtime_desc":
        case "modifytime_asc":
        case "modifytime_desc":
          that.datadataviewAttachments.sort({
            by: id.split("_")[0],
            dir: id.split("_")[1],
          });
          break;
        case "refresh":
          that.toolbarAttachments.setState({ keywords: "" });
          that.dataviewAttachments_reload(true);
          break;
        case "toggle":
          that.layoutUpsertArticle.getCell("colAttachments").toggle();
          break;
      }
    });
    this.toolbarAttachments.events.on("inputChange", function (id, keywords) {
      switch (id) {
        case "keywords":
          that.dataviewAttachments_reload(false);
          break;
      }
    });

  },
  toolbarAttachments_reload() {
    let mydata = [
      {
        id: "Article",
        type: "navItem",
        value: "预览",
        twoState: true,
        active: false,
        group: "ArticleOrAttachments",
      },
      {
        id: "Attachments",
        type: "navItem",
        value: "附件列表",
        twoState: true,
        active: true,
        group: "ArticleOrAttachments",
      },
      {
        type: "spacer",
      },
      {
        id: "upload",
        icon: "mdi mdi-cloud-upload blue",
        value: "上传文件",
      },
      {
        type: "separator",
      },
      {
        id: "copy",
        icon: "mdi mdi-content-copy",
        value: "复制",
        tooltip: "图像复制100%尺寸",
        items: [
          {
            id: "copy100",
            icon: "mdi mdi-moon-full",
            value: "100%图像尺寸/复制",
          },
          {
            id: "copy75",
            icon: "mdi mdi-moon-waning-gibbous",
            value: "75%图像尺寸",
          },
          {
            id: "copy50",
            icon: "mdi mdi-moon-last-quarter",
            value: "50%图像尺寸",
          },
          {
            id: "copy25",
            icon: "mdi mdi-moon-waning-crescent",
            value: "25%图像尺寸",
          },
        ],
      },
      {
        id: "sort",
        icon: "mdi mdi-sort",
        value: "排序",
        items: [
          {
            id: "value_asc",
            icon: "mdi mdi-sort-alphabetical-ascending",
            value: "名称升序",
          },
          {
            id: "value_desc",
            icon: "mdi mdi-sort-alphabetical-descending",
            value: "名称降序",
          },
          {
            type: "separator",
          },
          {
            id: "createtime_asc",
            icon: "mdi mdi-sort-clock-ascending",
            value: "创建时间升序",
          },
          {
            id: "createtime_desc",
            icon: "mdi mdi-sort-clock-descending",
            value: "创建时间降序",
          },
          {
            type: "separator",
          },
          {
            id: "modifytime_asc",
            icon: "mdi mdi-sort-clock-ascending-outline",
            value: "修改时间升序",
          },
          {
            id: "modifytime_desc",
            icon: "mdi mdi-sort-clock-descending-outline",
            value: "修改时间降序",
          },
        ],
      },
      {
        id: "delete",
        icon: "mdi mdi-delete red",
        tooltip: "删除",
      },
      {
        type: "spacer",
      },
      {
        id: "keywords",
        type: "input",
        icon: "mdi mdi-magnify",
        width: 150,
        placeholder: "输入关键字",
        tooltip: "通过关键字筛选",
      },
      {
        id: "refresh",
        icon: "mdi mdi-refresh",
      },

      {
        id: "toggle",
        tooltip: "折叠",
        icon: "mdi mdi-chevron-right",
      },
    ]; this.datatoolbarAttachments.parse(mydata);
  },
  getKeywords_toolbarAttachments() {
    return Helpers.getInputValue_toolbar(this.toolbarAttachments, "keywords");
  },
  // 3
  dataviewAttachments_create() {
    let mylist = new DataViewDHX(null, {
      data: this.datadataviewAttachments,
      gap: 10,
      multiselection: "ctrlClick",
      itemsInRow: 5,
      keyNavigation: true,
      editable: true,
      template: this.template,
    })
    return mylist;
  },
  dataviewAttachments_event() {
    let that = this;
    this.dataviewAttachments.events.on("beforeEditStart", function (id) {
      let title = "检测是否有权修改附件名称";
      var can = false;
      $.ajax({
        url: "/MineManager/MineArticles/ModifyAttachmentName/can",
        async: false,
        data: {
          attachmentid: id,
        },
        method: "GET",
        success: (res) => {
          switch (res.type) {
            case "success":
              can = true;
              that.datadataviewAttachments.getItem(id).oldvalue = that.datadataviewAttachments.getItem(id).value;
              Helpers.messageX(res.msg, title);
              break;
            case "warning":
              can = false;
              Helpers.messageX(res.msg, title);
              break;
            case "error":
              can = false;
              Helpers.alertX(res.msg, title);
              break;
          }
        },
        error: () => {
          can = false;
          Helpers.alertX("出现意外错误！", title);
        }
      });
      return can;
    });
    this.dataviewAttachments.events.on("beforeEditEnd", function (value, id) {
      if (that.datadataviewAttachments.getItem(id).oldvalue == value) return true;
      let title = "修改附件名称";
      var success = false;
      $.ajax({
        url: "/MineManager/MineArticles/ModifyAttachmentName/action",
        async: false,
        data: {
          attachmentid: id,
          name: value,
          _token: Helpers.getCSRF(),
        },
        method: "PUT",
        success: (res) => {
          switch (res.type) {
            case "success":
              success = true;
              that.datadataviewAttachments.update(id, {
                value: value,
                modifytime: (new Date()).getTime() / 1000,
              });
              Helpers.messageX(res.msg, title);
              break;
            case "warning":
              success = false;
              Helpers.messageX(res.msg, title);
              break;
            case "error":
              success = false;
              Helpers.alertX(res.msg, title);
              break;
          }
        },
        error: () => {
          success = false;
          Helpers.alertX("出现意外错误！", title);
        }
      });
      return success;
    });
  },
  dataviewAttachments_reload(sel = false) {
    let that = this;
    let title = "加载附件";
    AjaxDHX.get("/MineManager/MineArticles/DataviewAttachments/action", {
      articleid: this.articleid,
      keywords: this.getKeywords_toolbarAttachments(),
    }).then(function (res) {
      that.datadataviewAttachments.removeAll();
      switch (res.type) {
        case "success":
          var attachments = [];
          res.data.attachments.forEach(attachment => {
            attachment.url = that.mediaurl;
            attachments.push(attachment);
          });
          that.datadataviewAttachments.parse(attachments);
          if (sel) that.selectDefaultItems_dataviewAttachments();
          Helpers.messageX(res.msg, title);
          break;
        case "warning":
          Helpers.messageX(res.msg, title);
          break;
        case "error":
          Helpers.alertX(res.msg, title);
          break;
      }
    }).catch(e => {
      Helpers.alertX("发生意外错误！", title);
    });
  },
  getSelectedIds_dataviewAttachments() {
    return Helpers.getSelectedIds_dataview(this.dataviewAttachments);
  },
  selectDefaultItems_dataviewAttachments() {
    Helpers.selectDefaultItems_dataview(this.dataviewAttachments);
  },
  template({ value, url, filename, ext }) {
    var s = `<div class="list_item" style="text-align:center;">`;
    switch (ext) {
      case "jpg":
      case "jpeg":
      case "png":
      case "bmp":
        s += `<img src="${url}${filename}" style="width:120px;"/>`;
        break;
      case "mp3":
      case "wav":
        s += `<span class="mdi mdi-file-music mdi-48px" />`;
        break;
      case "mp4":
        s += `<span class="mdi mdi-video mdi-48px" />`;
        break;
      case "doc":
      case "docx":
        s += `<span class="mdi mdi-microsoft-word mdi-48px"/>`;
        break;
      default:
        s += `<span class="mdi mdi-file mdi-48px" />`;
    }

    s += `<h3 style="margin: 0">${value}</h3>
  </div>`;
    return s;
  },
  /**
   * 复制普通附件
   */
  copyitem({ value, filename }) {
    return `[${value}]({MEDIALABEL}${filename})`;
  },
  /**
   * 复制图片
   */
  copyimage({ value, filename, percent = 100 }) {
    return `<img alt="${value}" style="zoom:${percent}%" src="{MEDIALABEL}${filename}" />`;
  },
  clipboardItems(percent = 100) {
    let that = this;
    let title = "复制附件文本";
    var attachmentids = this.getSelectedIds_dataviewAttachments();
    if (attachmentids.length == 0) {
      Helpers.alertX("请选中要复制的附件！", title);
      return;
    }
    switch (percent) {
      case 100:
      case 75:
      case 50:
      case 25:
        break;
      default:
        percent = 100;
    }
    var s = attachmentids.map(attachmentid => {
      var attachment = that.datadataviewAttachments.getItem(attachmentid);
      switch (attachment.ext) {
        case "jpg":
        case "jpeg":
        case "png":
        case "bmp":
          return that.copyimage({
            value: attachment.value,
            filename: attachment.filename,
            percent: percent,
          });
        default:
          return that.copyitem({
            value: attachment.value,
            filename: attachment.filename,
          });
      }
    }).join("\n\n");
    s = "\n" + s + "\n\n";

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(s).then(() => {
        Helpers.messageX("已复制，粘贴到需要显示的位置", title, 2000);
      }).catch(e => {
        Helpers.alertX("复制失败", title);
      });
    } else {
      const input = document.createElement("input");
      document.body.appendChild(input);
      input.setAttribute("value", s);
      input.select();
      if (document.execCommand("copy")) {
        document.execCommand("copy");
      }
      document.body.removeChild(input);
      Helpers.messageX("已复制，粘贴到需要显示的位置", title, 2000);
    }
  },

  // 4.toolbarTheArticle
  toolbarTheArticle_create() {
    var mytoolbar = new ToolbarDHX(null, {
      data: this.datatoolbarTheArticle,
    });
    return mytoolbar;
  },
  toolbarTheArticle_event() {
    let that = this;
    this.toolbarTheArticle.events.on("click", function (id, e) {
      switch (id) {
        case "Attachments":
          that.layoutUpsertArticle.getCell("colTheArticle").hide();
          that.layoutUpsertArticle.getCell("colAttachments").show();
          that.toolbarTheArticle.setState({ Article: true, Attachments: false });
          break;
        case "toggle":
          that.layoutUpsertArticle.getCell("colTheArticle").toggle();
          break;
      }
    });
  },
  toolbarTheArticle_reload() {
    let mydata = [
      {
        id: "Article",
        type: "navItem",
        value: "预览",
        twoState: true,
        active: true,
        group: "ArticleOrAttachments",
      },
      {
        id: "Attachments",
        type: "navItem",
        disabled: this.articleid == 0,
        value: "附件列表",
        twoState: true,
        active: false,
        group: "ArticleOrAttachments",
      },
      {
        type: 'spacer'
      },
      {
        id: "toggle",
        tooltip: "折叠",
        icon: "mdi mdi-chevron-right",
      },
    ];
    this.datatoolbarTheArticle.parse(mydata);
  },

  // 5
  htmlTheArticle_create() { },
  htmlTheArticle_event() { },
  htmlTheArticle_reload(title, content) {
    // let title = this.formArticle.getItem("title").getValue()
    // let content = this.formArticle.getItem("content").getValue()
    // {MEDIALABEL} 替换为真实路径X
    let reg = new RegExp("{MEDIALABEL}", "ig")

    content = content.replace(reg, this.mediaurl);

    var html = `
      <div class="mine-submit-preview" style="height:auto;">
        <div class="title">` + marked.parse(title) + `</div>
        <div class="lookup" style="width:100%;height:auto;">` + marked.parse(content) + `</div>
      </div>
    `;
    // 添加行号（在attachHTML前）
    var module = document.createElement("div");
    module.innerHTML = html;
    var blocks = module.querySelectorAll('pre code');
    blocks.forEach((block) => {
      hljs.highlightElement(block);
      block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
      block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
    });
    this.layoutUpsertArticle
      .getCell("htmlTheArticle")
      .attachHTML(module.innerHTML);
  },
  // a
  InsertArticle() {
    let that = this;
    let title = "保存添加的文章";
    if (!this.formArticle.validate) {
      Helpers.alertX("文章内容表单验证失败！");
      return;
    }
    AjaxDHX.post("/MineManager/MineArticles/InsertArticle/action", {
      orgid: this.orgid,
      title: this.formArticle.getItem("title").getValue(),
      content: this.formArticle.getItem("content").getValue(),
      _token: Helpers.getCSRF(),
    }).then(function (res) {
      switch (res.type) {
        case "success":
          that.articleid = res.data.article.id;
          that.mediaurl = res.data.article.mediaurl;
          that.father.datagridArticles.add(res.data.article, 0);
          that.father.selectRows_gridArticles([that.articleid]);
          that.toolbarTheArticle.enable("Attachments");
          Helpers.messageX(res.msg, title);
          break;
        case "warning":
          Helpers.messageX(res.msg, title);
          break;
        case "error":
          Helpers.alertX(res.msg, title);
          break;
      }
    }).catch(e => {
      Helpers.alertX("出现意外错误！", title);
    });
  },
  // b
  ModifyArticle() {
    let that = this
    let title = "保存修改的文章";
    if (!this.formArticle.validate) {
      Helpers.alertX("文章内容表单验证失败！");
      return;
    }
    AjaxDHX.put("/MineManager/MineArticles/ModifyArticle/action", {
      articleid: this.articleid,
      title: this.formArticle.getItem("title").getValue(),
      content: this.formArticle.getItem("content").getValue(),
      _token: Helpers.getCSRF(),
    }).then(function (res) {
      switch (res.type) {
        case "success":
          that.father.datagridArticles.update(res.data.article.id, res.data.article);
          that.father.htmlTheArticle_reload(res.data.article.id);
          that.father.sidebarTheArticle_reload(res.data.article.id);
          Helpers.messageX(res.msg, title);
          break;
        case "warning":
          Helpers.messageX(res.msg, title);
          break;
        case "error":
          Helpers.alertX(res.msg, title);
          break;
      }
    }).catch(e => {
      Helpers.alertX("出现意外错误！", title);
    });
  },
});

export {
  WindowUpsertArticle,
}
