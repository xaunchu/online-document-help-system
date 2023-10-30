import dayjs from "dayjs";
import {
  DataCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Form as FormDHX,
  Window as WindowDHX,
  alert as AlertDHX,
  message as MessageDHX,
  ajax as AjaxDHX,
  i18n as i18nDHX
} from "dhx-suite-package";
import { marked } from 'marked';
import hljs from "highlight.js";
import { Helpers } from "../../../kinghelpers";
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

function template(item) {
  let template = "<div class='list_item'>";
  template += "<div class='item_name'>" + item.name; +"</div>";
  template += "<div class='item_name'>" + "<img src='" + item.html; + "' alt=''/></div>";
  template += "</div>";
  return template;
};

var WindowUpsertArticle = ({
  orgid: null,
  father: null,
  articleid: 0,
  mediapath: null,
  // 00
  windowUpsertArticle: null, // 外层窗口
  // 0
  layoutUpsertArticle: null,
  // 1.formTitle
  formTitle: null,
  // 2.formArticle
  formArticle: null,
  // 3.formFilesUpload
  formFilesUpload: null,
  // 4.listFiles
  listFiles: null,
  datalistFiles: new DataCollection(),
  // 5.htmlTheArticle
  // 6.InsertArticle
  // 7.ModifyArticle
  // 8.UploadFile
  init(orgid, articleid, father) {
    this.orgid = orgid;
    this.articleid = articleid;
    this.father = father;
    //
    this.windowUpsertArticle && this.windowUpsertArticle.destructor();
    this.windowUpsertArticle = this.windowUpsertArticle_create()
    this.windowUpsertArticle_event()
    this.windowUpsertArticle_reload();
    return this.windowUpsertArticle;
  },
  // 00
  windowUpsertArticle_create() {
    var mywindow = new WindowDHX({
      title: "新建/编辑文章",
      width: 800,
      height: 500,
      resizable: true,
      movable: true,
      closable: false,
      footer: true,
      modal: true,
    });
    mywindow.header.data.add({ type: "spacer" }, 2);
    mywindow.header.data.add({ icon: "mdi mdi-arrow-expand", id: "fullscreen" }, 3);
    mywindow.header.data.add({ icon: "mdi mdi-close", id: "close" }, 4);
    mywindow.footer.data.add({ type: "spacer" });
    mywindow.footer.data.add({
      type: "button",
      value: "关闭",
      id: "close"
    });
    mywindow.footer.data.add({
      type: "button",
      value: "保存",
      id: "ok",
    });
    mywindow.footer.data.add({ type: "spacer" });
    return mywindow;
  },
  windowUpsertArticle_event() {
    let that = this;
    var isFullScreen = false;
    this.windowUpsertArticle.header.events.on("click", function (id) {
      switch (id) {
        case "fullscreen":
          if (isFullScreen) {
            that.windowUpsertArticle.header.data.update("fullscreen", { icon: "mdi mdi-arrow-expand" })
            that.windowUpsertArticle.unsetFullScreen();
          } else {
            that.windowUpsertArticle.header.data.update("fullscreen", { icon: "mdi mdi-arrow-collapse" })
            that.windowUpsertArticle.setFullScreen();
          }
          isFullScreen = !isFullScreen;
          break;
        case "close":
          that.windowUpsertArticle.hide();
          that.windowUpsertArticle.destructor();
          break;
      }
    });
    this.windowUpsertArticle.footer.events.on("click", function (id) {
      switch (id) {
        case "close":
          that.windowUpsertArticle.hide();
          that.windowUpsertArticle.destructor();
          break;
        case "ok":
          if (that.articleid != 0) {
            that.ModifyArticle()
          } else {
            that.InsertArticle()
          }
          break;
      }
    });
  },
  windowUpsertArticle_reload() {
    this.layoutUpsertArticle && this.layoutUpsertArticle.destructor();
    this.layoutUpsertArticle = this.layoutUpsertArticle_create()
    this.layoutUpsertArticle_event()
    this.layoutUpsertArticle_reload()
    this.windowUpsertArticle.attach(this.layoutUpsertArticle)
  },
  // 0
  layoutUpsertArticle_create() {
    var mylayout = new LayoutDHX(null, {
      type: "none",
      cols: [
        {
          resizable: true,
          align: "end",
          width: "50%",
          rows: [
            {
              id: "formTitle",
              height: "content",
            },
            {
              id: "formArticle",
            },
            {
              header: "添加附件（保存后可添加）",
              height: "content",
              resizable: true,
              collapsable: true,
              collapsed: true,
              height: "30%",
              cols: [
                {
                  id: "formFilesUpload",
                  width: "50%",
                  // gravity: 1
                },
                {
                  id: "listFiles",
                  minWidth: "100px",
                  width: "50%",
                  // gravity: 4
                }
              ]
            },
          ],
        },
        {
          resizable: true,
          header: "预览",
          collapsable: true,
          align: "right",
          id: "htmlTheArticle",
          padding: "0 20px",
        },
      ],
    });
    return mylayout;
  },
  layoutUpsertArticle_event() {
  },
  layoutUpsertArticle_reload() {
    // 1.formTitle
    this.formTitle && this.formTitle.destructor();
    this.formTitle = this.formTitle_create();
    this.formTitle_event();
    // this.formTitle_reload()  合并到 formArticle_reload
    this.layoutUpsertArticle
      .getCell("formTitle")
      .attach(this.formTitle);
    // 2.formArticle
    this.formArticle && this.formArticle.destructor();
    this.formArticle = this.formArticle_create();
    this.formArticle_event();
    this.formArticle_reload();
    this.layoutUpsertArticle
      .getCell("formArticle")
      .attach(this.formArticle);
    // 3.formFilesUpload
    this.formFilesUpload && this.formFilesUpload.destructor();
    this.formFilesUpload = this.formFilesUpload_create();
    this.formFilesUpload_event();
    this.formFilesUpload_reload();
    this.layoutUpsertArticle
      .getCell("formFilesUpload")
      .attach(this.formFilesUpload);
    // 4.listFiles
    this.listFiles && this.listFiles.destructor();
    this.listFiles = this.listFiles_create();
    this.listFiles_event();
    this.listFiles_reload();
    this.layoutUpsertArticle
      .getCell("listFiles")
      .attach(this.listFiles);
    // 5.htmlTheArticle
  },
  // 1
  formTitle_create() {
    var myform = new FormDHX(null, {
      rows: [
        {
          name: "title",
          type: "input",
          width: "100%",
          require: true,
          placeholder: "请输入文章标题",
        },
      ]
    })
    return myform;
  },
  formTitle_event() {
    let that = this;
    this.formTitle.getItem("title").events.on("change", title => {
      that.htmlTheArticle_reload(title, that.formArticle.getItem("content").getValue());
    });
  },
  // formTitle_reload() {},

  // 2
  formArticle_create() {
    var myform = new FormDHX(null, {
      rows: [
        {
          css: "textareaEditor",
          name: "content",
          type: "textarea",
          placeholder: "在此开始...",
          width: "100%",
          height: "100%",
        },
      ]
    })
    return myform;
  },
  formArticle_event() {
    let that = this;
    this.formArticle.getItem("content").events.on("change", function (content) {
      that.htmlTheArticle_reload(that.formTitle.getItem("title").getValue(), content);
    })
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
          that.mediapath = res.data.article.mediapath;
          that.formTitle.getItem("title").setValue(res.data.article.title);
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
  // 3
  formFilesUpload_create() {
    var zh_cn = {
      simpleVaultText: "上传图片或视频",
      simpleVaultLabel: "上传文件"
    };
    i18nDHX.setLocale("form", zh_cn);
    var myform = new FormDHX(null, {
      width: "100%",
      rows: [
        {
          name: "simplevault",
          type: "simpleVault",
          css: "bg_white",
          label: "上传文件帮助：",
          helpMessage: "上传图片或视频，单击右侧列表复制链接，把它粘贴在文本框需要的位置即可",
          singleRequest: true,
          target: "/MineManager/UploadMedia/action"
        },
      ],
    });
    return myform;
  },
  formFilesUpload_event() {
    var that = this;
    var myevents = this.formFilesUpload.getItem("simplevault").events;
    myevents.on("change", function (files, value) {
      // FileReader 读取本地图片，也要保证左(simplevault)右(listFiles)统一。资源占用不算多，这里已是较优解
      var fileids = []; // 保留目前simplevault所有的文件id，第 2 步要用
      // 1.simplevault的文件有新增时，添加到右侧列表
      // 左有右有则跳过，左有右无则在右添加
      for (let i = 0; i < files.length; ++i) {
        var file = files[i];
        var id = file["id"];
        fileids.push(id);
        if (!that.datalistFiles.exists(id)) {
          var title = file.file["name"];
          var array = new Array();
          array["id"] = id;
          array["name"] = title;
          // 本地url
          var reader = new FileReader();
          reader.readAsDataURL(files[i].file);
          reader.onload = function (e) {
            array["html"] = this.result; // 每一轮只会新上传的那个，所以只读一次的办法是必要的
          }
          that.datalistFiles.add([array])
        }
      }
      // 2.simplevault的文件有删除时，从右侧列表删除
      // 右有左有则跳过，右有左无则在右删除
      that.datalistFiles.forEach(function (item, index, array) {
        if (!fileids.includes(item.id)) {
          that.datalistFiles.remove(item.id)
        }
      });
      // 上传
      var articleid = that.formArticle.getItem('articleid').getValue()
      var createtime = that.formArticle.getItem('createtime').getValue()
      that.formFilesUpload.getItem("simplevault").send({
        articleid: articleid,
        createtime: createtime,
        _token: Helpers.getCSRF(),
      })
    });
    myevents.on("beforeUploadFile", function (files, value) {
      // console.log("beforeUploadFile", files, value);
    });
    myevents.on("uploadComplete", function (files, value) {
      // console.log("uploadComplete", files, value);
    });
    myevents.on("uploadFile", function (file, value, res) {
      if (!res.msgid == 200) {
        AlertDHX({
          header: res.msg,
          text: "图片提交失败",
          buttons: ["确认"],
          buttonsAlignment: "right"
        })
      };
    });
  },
  formFilesUpload_reload() {

  },
  // 4
  listFiles_create() {
    var mylist = new ListDHX(null, {
      dragMode: true,
      data: this.datalistFiles,
      template: template,
    })
    return mylist;
  },
  listFiles_event() {
    var that = this;
    var myevents = this.listFiles.events;
    myevents.on("click", function (id, e) {
      var files = that.formFilesUpload.getItem("simplevault").getValue();
      var name;
      for (let i = 0; i < files.length; ++i) {
        var file = files[i]
        if (id == file["id"]) {
          name = file["file"]["name"];
          break;
        }
      }
      var md5name = "<"
      var mdLink = "\n\n![" + name + "]({MEDIALABEL}" + name + ")\n\n"
      navigator.clipboard.writeText(mdLink)
        .then(function (id) {
          MessageDHX({
            text: "已复制，粘贴在需要显示的位置即可",
            expire: 2000,
          });
        })
    })
    myevents.on("doubleClick", function (list) {
      console.log("双击查看图片")
    })
  },
  listFiles_reload() {

  },
  // 5
  htmlTheArticle_create() { },
  htmlTheArticle_event() { },
  htmlTheArticle_reload(title, content) {
    // let title = this.formTitle.getItem("title").getValue()
    // let content = this.formArticle.getItem("content").getValue()
    // {MEDIALABEL} 替换为真实路径X
    let reg = new RegExp("{MEDIALABEL}", "ig")

    content = content.replace(reg, this.mediapath);

    var html = "<div class='mine-submit-preview'><div class='title'>" + marked.parse(title) + "</div>" +
      "<div class='lookup'>" + marked.parse(content) + "</div></div>";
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
    if (!this.formTitle.validate()) {
      Helpers.alertX("文章标题表单验证失败！");
      return;
    }
    if (!this.formArticle.validate) {
      Helpers.alertX("文章内容表单验证失败！");
      return;
    }
    AjaxDHX.post("/MineManager/MineArticles/InsertArticle/action", {
      orgid: this.orgid,
      title: this.formTitle.getItem("title").getValue(),
      content: this.formArticle.getItem("content").getValue(),
      _token: Helpers.getCSRF(),
    }).then(function (res) {
      switch (res.type) {
        case "success":
          that.articleid = res.data.article.id;
          that.father.datagridArticles.add(res.data.article, 0);
          that.father.selectRows_gridArticles([that.articleid]);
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
    if (!this.formTitle.validate()) {
      Helpers.alertX("文章标题表单验证失败！");
      return;
    }
    if (!this.formArticle.validate) {
      Helpers.alertX("文章内容表单验证失败！");
      return;
    }
    AjaxDHX.put("/MineManager/MineArticles/ModifyArticle/action", {
      articleid: this.articleid,
      title: this.formTitle.getItem("title").getValue(),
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
