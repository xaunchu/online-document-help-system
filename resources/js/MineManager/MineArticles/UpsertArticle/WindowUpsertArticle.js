/* 我的文集 */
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
    init(orgid, articleid) {
        this.orgid = orgid;
        this.articleid = articleid;

        this.windowUpsertArticle && this.windowUpsertArticle.destructor();
        this.windowUpsertArticle = this.windowUpsertArticle_create()
        this.windowUpsertArticle_event()
        this.windowUpsertArticle_reload();
        return this.windowUpsertArticle;
    },
    // 00
    windowUpsertArticle_create() {
        var mywindow = new WindowDHX({
            title: "新建文章",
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
        var that = this;
        var typing = false;
        this.formTitle.getItem("title").events.on("change", title => {
            that.htmlTheArticle_reload(title, that.formArticle.getItem("content").getValue());
            // setTimeout(function () {
            //     if (typing) {
            //         that.htmlTheArticle_reload(title, that.formArticle.getItem("content").getValue());
            //     }
            // }, 0);
        });
    },
    // formTitle_reload() {},
    // 1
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
                    that.mediapath = res.data.mediapath;
                    that.formTitle.getItem("title").setValue(res.data.title);
                    that.formArticle.getItem("content").setValue(res.data.content);
                    that.htmlTheArticle_reload();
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
    InsertArticle() {
        let that = this;
        if (!this.formTitle.validate()) {
            Helpers.alertX("文章标题表单验证失败！");
            return;
        }
        if (!this.formArticle.validate) {
            Helpers.alertX("文章内容表单验证失败！");
            return;
        }
        AjaxDHX.post("/MineManager/InsertArticle/action", {
            title: this.formTitle.getItem("title").getValue(),
            content: this.formArticle.getItem("content").getValue(),
            _token: Helpers.getCSRF(),
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.windowUpsertArticle_reload(res.data.article.id, res.data.article.createtime)
                    AlertDHX({
                        header: res.msg,
                        text: "文章已保存成功，您可以添加图片和视频了",
                        buttons: ["好的"],
                        buttonsAlignment: "right"
                    })
                    break;
                case "warning":
                    AlertDHX({
                        header: res.msg,
                        text: "文章保存失败",
                        buttons: ["好的"],
                        buttonsAlignment: "right"
                    })
                    break;
                case "error":
                    break;
            }
        }).catch(function (err) {
            console.log(err);
        });
    },
    ModifyArticle() {
        var that = this
        var title = this.formArticle.getItem("title").getValue()
        var articleid = this.formArticle.getItem("articleid").getValue()
        var content = this.formArticle.getItem("content").getValue()
        if (title.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "标题不能为空，请输入标题",
                buttons: ["关闭"],
            });
        } else if (content.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "文章内容不能为空，请输入文章内容",
                buttons: ["关闭"],
            });
        }
        AjaxDHX.post("/MineManager/ModifyArticle/action", {
            title: title,
            content: content,
            articleid: articleid,
            _token: Helpers.getCSRF(),
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    break;
                case "warning":
                    AlertDHX({
                        header: res.msg,
                        text: "文章提交失败",
                        buttons: ["好的"],
                        buttonsAlignment: "right"
                    })
                    break;
                case "error":
                    break;
            }
        }).catch(function (err) {
            console.log(err);
        });
    },
});

// var LayoutMineModify = ({
//     // 0
//     windowModifyArticle: null,
//     layoutMineModify: null,
//     // 1.1
//     formArticle: null,
//     // 1.2
//     // 1.3
//     // 1.3.1
//     formFilesUpload: null,
//     // 1.3.2
//     listFiles: null,
//     datalistFiles: new DataCollection(),
//     init() {
//         this.windowModifyArticle = this.windowModifyArticle_create()
//         this.windowModifyArticle_event()
//         this.windowModifyArticle_reload()
//         return this.windowModifyArticle;
//     },
//     windowModifyArticle_create() {
//         var mywindow = new WindowDHX({
//             title: "修改文章",
//             width: "960",
//             height: "630",
//             resizable: true,
//             movable: true,
//             closable: false,
//             footer: true,
//             modal: true,
//         });
//         mywindow.header.data.add({ type: "spacer" }, 2);
//         mywindow.header.data.add({ icon: "dxi dxi-arrow-expand", id: "fullscreen" }, 3);
//         mywindow.header.data.add({ icon: "dxi dxi-close", id: "close" }, 4);
//         mywindow.footer.data.add({ type: "spacer" });
//         mywindow.footer.data.add({
//             type: "button",
//             view: "link",
//             color: "primary",
//             value: "取消",
//             id: "close"
//         });
//         mywindow.footer.data.add({
//             type: "button",
//             view: "flat",
//             color: "primary",
//             value: "保存",
//             id: "ok",
//         });
//         mywindow.footer.data.add({ type: "spacer" });
//         return mywindow;
//     },
//     windowModifyArticle_event() {
//         var that = this;
//         var isFullScreen = false;
//         this.windowModifyArticle.header.events.on("click", function (id) {
//             switch (id) {
//                 case "fullscreen":
//                     if (isFullScreen) {
//                         that.windowModifyArticle.header.data.update("fullscreen", { icon: "dxi dxi-arrow-expand" })
//                         that.windowModifyArticle.unsetFullScreen();
//                     } else {
//                         that.windowModifyArticle.header.data.update("fullscreen", { icon: "dxi dxi-arrow-collapse" })
//                         that.windowModifyArticle.setFullScreen();
//                     }
//                     isFullScreen = !isFullScreen;
//                     break;
//                 case "close":
//                     that.windowModifyArticle.hide();
//                     break;
//             }
//         });
//         this.windowModifyArticle.footer.events.on("click", function (id) {
//             if (id == "close") {
//                 that.windowModifyArticle.hide();
//             } else if (id == "ok") {
//                 that.ModifyArticle()
//             }
//         });
//     },
//     windowModifyArticle_reload(articleid) {
//         var that = this;
//         this.layoutMineModify = this.layoutMineModify_create()
//         this.layoutMineModify_event()
//         this.layoutMineModify_reload()
//         this.windowModifyArticle.attach(this.layoutMineModify)
//         if (articleid != undefined) {
//             AjaxDHX.get("/MineManager/ModifyArticle/original", { articleid: articleid })
//                 .then(function (res) {
//                     switch (res.type) {
//                         case "success":
//                             Helpers.messageX(res.msg);
//                             that.formArticle.getItem("articleid").setValue(res.data['articleid'])
//                             that.formArticle.getItem("createtime").setValue(res.data['createtime'])
//                             that.formArticle.getItem("title").setValue(res.data['title'])
//                             that.formArticle.getItem("content").setValue(res.data['content'])
//                             var html = "<div class='mine-submit-preview'><div class='title'>" + marked.parse(res.data['title']) + "</div>" +
//                                 "<div class='lookup'>" + marked.parse(res.data['preview']) + "</div></div>";
//                             // 添加行号（在attachHTML前）
//                             var module = document.createElement("div");
//                             module.innerHTML = html;
//                             var blocks = module.querySelectorAll('pre code');
//                             blocks.forEach((block) => {
//                                 hljs.highlightElement(block);
//                                 block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
//                                 block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
//                             });
//                             that.layoutMineModify.getCell("htmlTheArticle").attachHTML(module.innerHTML);
//                             break;
//                         case "warning":
//                             break;
//                         case "error":
//                             break;
//                     }
//                 })
//         } else {

//         }
//     },
//     layoutMineModify_create() {
//         var mylayout = new LayoutDHX(null, {
//             type: "line",
//             cols: [
//                 {
//                     type: "line",
//                     resizable: true,
//                     rows: [
//                         {
//                             id: "formArticle1",
//                             header: "在线编辑",
//                             resizable: true,
//                             rows: [
//                                 {
//                                     id: "formArticle",
//                                     align: "end",
//                                     padding: "0",
//                                     height: "content",
//                                 },
//                                 {
//                                     id: "formArticle",
//                                 }
//                             ]
//                         },
//                         {
//                             header: "添加附件",
//                             height: "content",
//                             resizable: true,
//                             collapsable: true,
//                             collapsed: true,
//                             align: "end",
//                             height: "194",
//                             cols: [
//                                 {
//                                     id: "formFilesUpload",
//                                     // width: "275",
//                                     gravity: 1
//                                 },
//                                 {
//                                     id: "listFiles",
//                                     minWidth: "100px",
//                                     gravity: 4
//                                 }
//                             ]
//                         },
//                     ],
//                 },
//                 {
//                     resizable: true,
//                     header: "预览",
//                     collapsable: true,
//                     align: "right",
//                     rows: [
//                         {
//                             id: "htmlTheArticle",
//                             padding: "0 20px",
//                         },
//                     ]

//                 },
//             ],
//         });
//         return mylayout;
//     },
//     layoutMineModify_event() {
//     },
//     layoutMineModify_reload() {
//         // formArticle
//         this.formArticle = this.formArticle_create()
//         this.formArticle_event()
//         this.formArticle_reload()
//         this.layoutMineModify.getCell("formArticle").attach(this.formArticle)
//         // formArticle
//         this.formArticle = this.formArticle_create()
//         this.formArticle_event()
//         this.formArticle_reload()
//         this.layoutMineModify.getCell("formArticle").attach(this.formArticle)
//         // formFilesUpload
//         this.formFilesUpload = this.formFilesUpload_create()
//         this.formFilesUpload_event()
//         this.formFilesUpload_reload()
//         this.layoutMineModify.getCell("formFilesUpload").attach(this.formFilesUpload)
//         // listFiles
//         this.listFiles = this.listFiles_create()
//         this.listFiles_event()
//         this.listFiles_reload()
//         this.layoutMineModify.getCell("listFiles").attach(this.listFiles)
//     },

//     formArticle_create() {
//         let myform = new FormDHX(null, {
//             height: 48,
//             cols: [{
//                 id: "articleid",
//                 type: "input",
//                 width: "50",
//                 value: ""
//             },
//             {
//                 id: "createtime",
//                 type: "input",
//                 width: "100",
//                 value: ""
//             },
//             {
//                 type: "spacer",
//             },
//             {
//                 id: "title",
//                 type: "input",
//                 width: "100%",
//                 require: true,
//                 placeholder: "标题",
//             }]
//         })
//         return myform;
//     },
//     formArticle_event() {
//         let that = this;
//         this.formArticle.getItem("title").events.on("input", function (value) {
//             that.htmlTheArticle_reload()
//         })
//     },
//     formArticle_reload() {

//     },
//     formArticle_create() {
//         const myform = new FormDHX(null, {
//             width: "100%",
//             height: "100%",
//             padding: "0px",
//             rows: [
//                 {
//                     css: "textareaEditor",
//                     name: "content",
//                     type: "textarea",
//                     placeholder: "在此开始...",
//                     width: "100%",
//                     height: "100%",
//                 }
//             ]
//         })
//         return myform;
//     },
//     formArticle_event() {
//         const that = this;
//         this.formArticle.getItem("content").events.on("input", function (value) {
//             that.htmlTheArticle_reload()
//         })
//     },
//     formArticle_reload() {

//     },
//     formFilesUpload_create() {
//         var zh_cn = {
//             simpleVaultText: "上传图片或视频",
//             simpleVaultLabel: "上传文件"
//         };
//         i18nDHX.setLocale("form", zh_cn);
//         var myform = new FormDHX(null, {
//             width: "100%",
//             rows: [
//                 {
//                     name: "simplevault",
//                     type: "simpleVault",
//                     css: "bg_white",
//                     label: "上传文件帮助：",
//                     helpMessage: "上传图片或视频，单击右侧列表复制链接，把它粘贴在文本框需要的位置即可",
//                     singleRequest: true,
//                     target: "/MineManager/UploadMedia/action"
//                 },
//             ],
//         });
//         return myform;
//     },
//     formFilesUpload_event() {
//         var that = this;
//         var myevents = this.formFilesUpload.getItem("simplevault").events;
//         myevents.on("change", function (files, value) {
//             // FileReader 读取本地图片，也要保证左(simplevault)右(listFiles)统一。资源占用不算多，这里已是较优解
//             var fileids = []; // 保留目前simplevault所有的文件id，第 2 步要用
//             // 1.simplevault的文件有新增时，添加到右侧列表
//             // 左有右有则跳过，左有右无则在右添加
//             for (let i = 0; i < files.length; ++i) {
//                 var file = files[i];
//                 var id = file["id"];
//                 fileids.push(id);
//                 if (!that.datalistFiles.exists(id)) {
//                     var title = file.file["name"];
//                     var array = new Array();
//                     array["id"] = id;
//                     array["name"] = title;
//                     // 本地url
//                     var reader = new FileReader();
//                     reader.readAsDataURL(files[i].file);
//                     reader.onload = function (e) {
//                         array["html"] = this.result; // 每一轮只会新上传的那个，所以只读一次的办法是必要的
//                     }
//                     that.datalistFiles.add([array])
//                 }
//             }
//             // 2.simplevault的文件有删除时，从右侧列表删除
//             // 右有左有则跳过，右有左无则在右删除
//             that.datalistFiles.forEach(function (item, index, array) {
//                 if (!fileids.includes(item.id)) {
//                     that.datalistFiles.remove(item.id)
//                 }
//             });
//             // 上传
//             var articleid = that.formArticle.getItem('articleid').getValue()
//             var createtime = that.formArticle.getItem('createtime').getValue()
//             that.formFilesUpload.getItem("simplevault").send({
//                 createtime: createtime,
//                 articleid: articleid,
//                 _token: Helpers.getCSRF(),
//             })
//         });
//         myevents.on("uploadFile", function (file, value, res) {
//             if (!res.msgid == 200) {
//                 AlertDHX({
//                     header: res.msg,
//                     text: "图片提交失败",
//                     buttons: ["确认"],
//                     buttonsAlignment: "right"
//                 })
//             };
//         });
//     },
//     formFilesUpload_reload() {

//     },
//     listFiles_create() {
//         var mylist = new ListDHX(null, {
//             dragMode: true,
//             data: this.datalistFiles,
//             template: template,
//         })
//         return mylist;
//     },
//     listFiles_event() {
//         var that = this;
//         var myevents = this.listFiles.events;
//         myevents.on("click", function (id, e) {
//             var files = that.formFilesUpload.getItem("simplevault").getValue();
//             var name;
//             for (let i = 0; i < files.length; ++i) {
//                 var file = files[i]
//                 if (id == file["id"]) {
//                     name = file["file"]["name"];
//                     break;
//                 }
//             }

//             var mdLink = "\n\n![" + name + "]({MEDIALABEL}" + name + ")\n\n"
//             navigator.clipboard.writeText(mdLink)
//                 .then(function (id) {
//                     MessageDHX({
//                         text: "已复制，粘贴在需要显示的位置即可",
//                         expire: 2000,
//                     });
//                 })
//         })
//         myevents.on("doubleClick", function (list) {
//             console.log("双击查看图片")
//         })
//     },
//     listFiles_reload() {

//     },
//     htmlTheArticle_create() { },
//     htmlTheArticle_event() { },
//     htmlTheArticle_reload() {
//         var title = this.formArticle.getItem("title").getValue()
//         var content = this.formArticle.getItem("content").getValue()
//         var articleid = this.formArticle.getItem('articleid').getValue()
//         var createtime = this.formArticle.getItem('createtime').getValue()
//         // {MEDIALABEL} 替换为真实路径
//         var reg = new RegExp("{MEDIALABEL}", "ig")

//         content = content.replace(reg, '/storage/media/' +
//             dayjs.unix(createtime).year() + '/' + (dayjs.unix(createtime).month() + 1) + '/' + dayjs.unix(createtime).date() + '/' + articleid + '/');

//         var html = "<div class='mine-submit-preview'><div class='title'>" + marked.parse(title) + "</div>" +
//             "<div class='lookup'>" + marked.parse(content) + "</div></div>";
//         // 添加行号（在attachHTML前）
//         var module = document.createElement("div");
//         module.innerHTML = html;
//         var blocks = module.querySelectorAll('pre code');
//         blocks.forEach((block) => {
//             hljs.highlightElement(block);
//             block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
//             block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
//         });
//         this.layoutMineModify.getCell("htmlTheArticle").attachHTML(module.innerHTML);
//     },
//     ModifyArticle() {
//         var that = this
//         var title = this.formArticle.getItem("title").getValue()
//         var articleid = this.formArticle.getItem("articleid").getValue()
//         var content = this.formArticle.getItem("content").getValue()
//         if (title.trim() == '') {
//             AlertDHX({
//                 header: "！！包含空字符串",
//                 text: "标题不能为空，请输入标题",
//                 buttons: ["关闭"],
//             });
//         } else if (content.trim() == '') {
//             AlertDHX({
//                 header: "！！包含空字符串",
//                 text: "文章内容不能为空，请输入文章内容",
//                 buttons: ["关闭"],
//             });
//         }
//         AjaxDHX.post("/MineManager/ModifyArticle/action", {
//             title: title,
//             content: content,
//             articleid: articleid,
//             _token: Helpers.getCSRF(),
//         }).then(function (res) {
//             switch (res.type) {
//                 case "success":
//                     Helpers.messageX(res.msg);
//                     break;
//                 case "warning":
//                     AlertDHX({
//                         header: res.msg,
//                         text: "文章提交失败",
//                         buttons: ["好的"],
//                         buttonsAlignment: "right"
//                     })
//                     break;
//                 case "error":
//                     break;
//             }
//         }).catch(function (err) {
//             console.log(err);
//         });
//     },
//     getCSRF() {
//         return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
//     },
// })

export {
    WindowUpsertArticle,
}
