import {
    Layout as LayoutDHX,
    List as ListDHX,
    Grid as GridDHX,
    Sidebar as SidebarDHX,
    Toolbar as ToolbarDHX,
    ajax as AjaxDHX,
    Pagination as PaginationDHX,
    Form as FormDHX,
    Window as WindowDHX,
    alert as AlertDHX,
    DataCollection,
    AwaitRedrawDHX,
} from "dhx-suite-package";

import { LayoutAssignHomework, WindowAssignHomework } from "./layoutAssignHomework";
import { Helpers } from "../kinghelpers";
import { marked } from "marked";
import hljs from "highlight.js";
import dayjs from "dayjs";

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

var LayoutMineHomework = ({
    layoutMyHomework: null,
    listCourse: null,
    listMyHomework: null,

    layoutMyHomeworkEdit: null,
    formMyHomeworkEdit: null,
    windowMyHomeworkEdit: null,

    fireForm: null,

    paginationArticles: null,

    toolbarMyHomework: null,
    datalistCourse: new DataCollection(),
    datalistMyHomework: new DataCollection(),

    windowMySubmit: null,
    gridMySubmit: null,
    datagridMySubmit: new DataCollection(),
    layoutMySubmit: null,

    init() {
        this.layoutMyHomework = this.layoutMyHomework_create();
        this.layoutMyHomework_event();
        this.layoutMyHomework_reload();
        return this.layoutMyHomework;
    },
    reload() {
        this.listMyHomework_reload();
        this.listcontent_reload();
    },
    layoutMyHomework_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "课程名称",
                    collapsable: true,
                    resizable: true,
                    width: "20%",
                    rows: [
                        {
                            id: "listCourse",

                        },
                        {
                            id: "paginationArticles",
                            height: "content"
                        }
                    ]
                },
                {
                    header: "作业列表",
                    collapsable: true,
                    resizable: true,
                    collapsed: true,
                    id: "listMyHomework",
                    width: "20%"
                },
                {
                    id: "Homework",
                    width: "auto",
                    rows: [
                        {
                            id: "toolbarMyHomework",
                            height: "content",
                        },
                        {
                            header: "作业内容",
                            id: "HomeworkContent",
                            height: "content"
                        }
                    ]
                },
            ]
        })
        return mylayout;
    },
    layoutMyHomework_event() {
        var that = this;
    },
    layoutMyHomework_reload() {
        //课程名称
        this.listCourse = this.listCourse_create();
        this.listCourse_event();
        this.listCourse_reload();
        this.layoutMyHomework
            .getCell("listCourse")
            .attach(this.listCourse);
        //作业列表
        this.listMyHomework = this.listMyHomework_create();
        this.listMyHomework_event();
        this.listMyHomework_reload();
        this.layoutMyHomework
            .getCell("listMyHomework")
            .attach(this.listMyHomework);
        //分页
        this.paginationArticles = this.paginationArticles_create();
        this.paginationArticles_event();
        this.paginationArticles_reload();
        this.layoutMyHomework
            .getCell("paginationArticles")
            .attach(this.paginationArticles);
        //toolbarMyHomework
        this.toolbarMyHomework = this.toolbarMyHomework_create();
        this.toolbarMyHomework_event()
        this.toolbarMyHomework_reload()
        this.layoutMyHomework
            .getCell("toolbarMyHomework")
            .attach(this.toolbarMyHomework)
        //提交表单
        this.formMyHomeworkEdit = this.formMyHomeworkEdit_create()
        this.formMyHomeworkEdit_event()
        this.formMyHomeworkEdit_reload()

        this.windowMyHomeworkEdit = this.windowMyHomeworkEdit_create()
        this.windowMyHomeworkEdit_event()
        this.windowMyHomeworkEdit_reload()

        this.windowMySubmit = this.windowMySubmit_create()
        this.windowMySubmit_event()
        // this.windowMySubmit_reload()
    },
    listCourse_create() {
        var that = this;
        var mylist = new ListDHX(null, {
            data: that.datalistCourse,
            template: that.CourseInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylist;
    },
    listCourse_event() {
        var that = this;
        var myevents = that.listCourse.events;
        myevents.on("click", function (id) {
            var type
            AjaxDHX.get("MineManager/IsHomeworkOrCourse/action", {
                id: id
            }).then(function (res) {
                if (res.data.type == "course") {
                    that.MyHomeworkGet(id);
                    that.htmlTheHomework_reload(id)
                } else {
                    that.windowMySubmit_reload();
                    that.windowMySubmit.show();
                    that.htmlMyHomework_reload(id)
                }
            })


        })
        myevents.on("doubleClick", function (id) {
            that.MyHomeworkRemove(id)
        })
    },
    listCourse_reload() {
        var that = this
        AjaxDHX.get("/MineManager/MyCourses/action").then(function (res) {
            that.listCourse.data.parse(res.data)
        })
    },
    paginationArticles_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.listCourse.data
        });
        mypagination.setPageSize(12)
        return mypagination;
    },
    paginationArticles_event() {

    },
    paginationArticles_reload() {

    },
    listMyHomework_create() {
        var that = this;
        var mylistcontent = new ListDHX(null, {
            data: that.datalistMyHomework,
            template: that.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylistcontent;
    },
    listMyHomework_event() {
        var that = this;
        var myevents = this.listMyHomework.events;
        myevents.on("click", function (id) {
            that.htmlTheHomework_reload(id)
        })
    },
    listMyHomework_reload(courseid) {
        var that = this;
        AjaxDHX.get("/MineManager/MyHomework/action", {
            courseid: courseid
        }).then(
            function (res) {
                //addHomeWorks(courseid)
            }
        )
    },
    toolbarMyHomework_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                {
                    type: "spacer"
                },
                {
                    id: "new",
                    value: "新建",
                    type: "navItem",
                    icon: "dxi dxi-plus"
                },
                {
                    id: "edit",
                    value: "修改",
                    type: "navItem",
                    icon: "dxi dxi-pencil"
                },
                {
                    id: "save",
                    value: "保存",
                    type: "navItem",
                    icon: "dxi dxi-content-save"
                },
                {
                    id: "submit",
                    value: "提交",
                    type: "navItem",
                    icon: "dxi dxi-file-export"
                },
                {
                    id: "mySubmit",
                    value: "我的提交",
                    icon: "dxi dxi-file-export"
                },
                {
                    type: "separator"
                },
                {
                    id: "delete",
                    value: "删除",
                    type: "navItem",
                    icon: "dxi dxi-delete"
                },
                {
                    id: "refresh",
                    value: "刷新",
                    type: "navItem",
                    icon: "dxi dxi-rotate-right"
                },
                {
                    id: "setTop",
                    value: "标记为完成",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-top"
                },
                {
                    id: "setNotTop",
                    value: "标记为未完成",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-bottom"
                },
                {
                    type: "spacer"
                },
            ]
        });
        mytoolbar.hide("memoid");
        mytoolbar.hide("setNotTop");
        return mytoolbar;
    },
    toolbarMyHomework_event() {
        var that = this;
        var myevents = that.toolbarMyHomework.events;
        myevents.on("click", function (id) {
            switch (id) {
                case 'new':
                    if (true) {
                        var parentId = that.listMyHomework.selection.getId()
                        that.windowMyHomeworkEdit_reload(parentId)
                        that.windowMyHomeworkEdit.show()
                    } else {
                        var parentId = that.listCourse.selection.getId()
                        LayoutAssignHomework.windowAssignHomework_reload(parentId)
                        WindowAssignHomework.show()
                    }
                    that.listMyHomework_reload();
                    break;
                case 'submit':
                    that.windowMySubmit_reload();
                    // that.windowMySubmit.
                    that.windowMySubmit.show();
                    break;
                case "mySubmit":
                    that.windowMySubmit_reload();
                    that.windowMySubmit.show();
                    break;
                case 'delete':
                    that.listMyHomework_reload();
                    break;
                case 'refresh':
                    break;
                case 'edit':
                    break;
                case 'submit':
                    break;
            }
        });
    },
    toolbarMyHomework_reload() {

    },
    layoutMyHomeworkEdit_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    type: "line",
                    header: "编辑作业",
                    collapsable: true,
                    resizable: true,
                    id: "editform",
                    width: "50%",
                    rows: [
                        {
                            id: "formMyHomeworkEdit",

                        },
                        {
                            height: "content",
                            id: "fileUpload",
                            collapsable: true,

                        }
                    ]

                },
                {
                    header: "预览",
                    collapsable: true,
                    resizable: true,
                    id: "htmlTheArticle",
                },
                {
                    header: "作业要求",
                    collapsable: true,
                    resizable: true,
                    collapsed: true,
                    id: "htmlRequire"
                }
            ]
        })
        return mylayout;
    },
    layoutMyHomeworkEdit_event() {

    },
    layoutMyHomeworkEdit_reload() {
        this.formMyHomeworkEdit = this.formMyHomeworkEdit_create();
        this.formMyHomeworkEdit_event();
        this.formMyHomeworkEdit_reload();
        this.layoutMyHomeworkEdit.getCell("formMyHomeworkEdit").attach(this.formMyHomeworkEdit);
    },
    windowMyHomeworkEdit_create() {
        var mywindow = new WindowDHX({
            title: "我的作业",
            width: "960",
            height: "630",
            resizable: true,
            movable: true,
            closable: false,
            footer: true,
            modal: true,
        });
        mywindow.header.data.add({ type: "spacer" }, 2);
        mywindow.header.data.add({ icon: "dxi dxi-arrow-expand", id: "fullscreen" }, 3);
        mywindow.header.data.add({ icon: "dxi dxi-close", id: "close" }, 4);
        mywindow.footer.data.add({ type: "spacer" });
        mywindow.footer.data.add({
            type: "button",
            view: "link",
            color: "primary",
            value: "取消",
            id: "decline"
        });
        mywindow.footer.data.add({
            type: "button",
            view: "flat",
            color: "primary",
            value: "保存",
            id: "accept",
        });
        mywindow.footer.data.add({ type: "spacer" });
        return mywindow;
    },
    windowMyHomeworkEdit_event() {
        var that = this;
        var isFullScreen = false;
        this.windowMyHomeworkEdit.header.events.on("click", function (id) {
            switch (id) {
                case "fullscreen":
                    if (isFullScreen) {
                        that.windowMyHomeworkEdit.header.data.update("fullscreen", { icon: "dxi dxi-arrow-expand" })
                        that.windowMyHomeworkEdit.unsetFullScreen();
                    } else {
                        that.windowMyHomeworkEdit.header.data.update("fullscreen", { icon: "dxi dxi-arrow-collapse" })
                        that.windowMyHomeworkEdit.setFullScreen();
                    }
                    isFullScreen = !isFullScreen;
                    break;
                case "close":
                    that.windowMyHomeworkEdit.hide();
                    break;
            }
        });
        this.windowMyHomeworkEdit.footer.events.on("click", function (id) {
            if (id == "decline") {
                that.windowMyHomeworkEdit.hide();
            } else if (id == "accept") {
                var articleid = that.formMyHomeworkEdit.getItem("articleid").getValue()
                var createtime = that.formMyHomeworkEdit.getItem("createtime").getValue()
                if (articleid != "" && createtime != "") {
                    that.homeworkModify()

                } else {
                    that.homeworkReserve()
                }
            }
        });
    },
    windowMyHomeworkEdit_reload(parentId, articleid, createtime) {
        var that = this;
        if (articleid != undefined && createtime != undefined) {
            // 保存后则保留，添加id并启动图片提交功能
            this.formMyHomeworkEdit.getItem("articleid").setValue(articleid)
            this.formMyHomeworkEdit.getItem("createtime").setValue(createtime)
            //this.fileForm.getItem("simplevault").enable()
        } else {
            this.layoutMyHomeworkEdit = this.layoutMyHomeworkEdit_create()
            this.layoutMyHomeworkEdit_event()
            this.layoutMyHomeworkEdit_reload()
            this.windowMyHomeworkEdit.attach(this.layoutMyHomeworkEdit)
            // 新建则清空所有
            this.formMyHomeworkEdit.getItem("articleid").setValue("")
            this.formMyHomeworkEdit.getItem("title").setValue("")
            this.formMyHomeworkEdit.getItem("parentId").setValue(parentId)
            // this.fileForm.getItem("simplevault").clear();
            // this.fileForm.getItem("simplevault").disable();
            // this.datalistFiles.removeAll()
            this.layoutMyHomeworkEdit.getCell("htmlTheArticle").attachHTML("")
        }
    },
    formMyHomeworkEdit_create() {
        var myform = new FormDHX(null, {
            rows: [
                {
                    height: "content",
                    cols: [
                        {
                            id: "articleid",
                            type: "input",
                            width: "50",
                            value: ""
                        },
                        {
                            id: "parentId",
                            type: "input",
                            width: "50",
                            value: ""
                        },
                        {
                            id: "createtime",
                            type: "input",
                            width: "100",
                            value: ""
                        },
                        {
                            type: "spacer",
                        },
                        {
                            id: "title",
                            type: "input",
                            width: "100%",
                            require: true,
                            placeholder: "标题",
                        }]
                },
                {
                    type: "spacer",
                },
                {
                    padding: "0px",
                    css: "textareaEditor",
                    name: "textareaEditor",
                    type: "textarea",
                    placeholder: "在此开始...",
                    width: "100%",
                    height: "100%",
                }
            ]

        })
        myform.getItem("parentId").hide();
        myform.getItem("articleid").hide();
        myform.getItem("createtime").hide();
        return myform;
    },
    formMyHomeworkEdit_event() {
        var that = this;
        this.formMyHomeworkEdit.getItem("title").events.on("input", function (value) {
            that.htmlTheArticle_reload()
        })
        this.formMyHomeworkEdit.getItem("textareaEditor").events.on("input", function (value) {
            that.htmlTheArticle_reload()
        })
    },
    formMyHomeworkEdit_reload() {

    },
    layoutMySubmit_create() {
        var mylayout = new LayoutDHX(null, {
            cols: [
                {
                    header: "我的提交",
                    id: "mySubmit",
                }
            ]
        })
        return mylayout
    },
    layoutMySubmit_event() {

    },
    layoutMySubmit_reload() {
        this.gridMySubmit = this.gridMySubmit_create()
        this.gridMySubmit_event()
        this.gridMySubmit_reload()
        this.layoutMySubmit.getCell("mySubmit").attach(this.gridMySubmit)
        this.htmlTheArticle_reload()
    },
    MyHomeworkGet(id) {
        var that = this;
        AjaxDHX.get("/MineManager/MyHomework/action", {
            courseid: id
        }).then(function (res) {
            switch (res.type) {
                case 'success':
                    that.addHomeWorks(id, res.data)
                    break;
            }
        });
    },
    MyHomeworkRemove(id) {
        var that = this;
        AjaxDHX.get("/MineManager/MyHomework/action", {
            courseid: id
        }).then(function (res) {
            switch (res.type) {
                case 'success':
                    that.removeHomeWorks(res.data)
                    break;
            }
        });
    },
    gridMySubmit_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridMySubmit,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridMySubmit.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    template: function (text, row, col) {
                        if (row.title) {
                            return row.title;
                        }
                        else if (row.name) {
                            return row.name;
                        }
                    },
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return dayjs.unix(text).fromNow();
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMySubmit_event() {
        var that = this;
        var myevents = that.gridMySubmit.events;
        myevents.on("click", function (id) {
            that.htmlMyHomework_reload(id)
            that.windowMySubmit.getCell("score").setValue(100);
            that.windowMySubmit.paint()
        })
    },
    gridMySubmit_reload() {
        var that = this;
        var categoryid = that.listCourse.selection.getId()

        AjaxDHX.get("/MineManager/MySubmit/action", {
            categoryid: categoryid[0]
        }).then(function (res) {
            switch (res.type) {
                case 'success':
                    that.datagridMySubmit.parse(res.data);
                    break;
            }
        })
    },
    windowMySubmit_create() {
        var mywindow = new WindowDHX({
            width: "350",
            height: "650",
            resizable: true,
            movable: true,
            closable: false,
            footer: true,
            modal: false,
            left: 1200,
            top: 70
        });
        mywindow.header.data.add({ value: "得分", id: "score" }, 2);
        mywindow.header.data.add({ type: "spacer" });
        mywindow.header.data.add({ icon: "dxi dxi-arrow-expand", id: "fullscreen" }, 3);
        mywindow.header.data.add({ icon: "dxi dxi-close", id: "close" }, 4);

        mywindow.footer.data.add({
            type: "button",
            view: "link",
            color: "primary",
            value: "取消",
            id: "decline"
        });
        mywindow.footer.data.add({
            type: "button",
            view: "flat",
            color: "primary",
            value: "提交",
            id: "submit",
        });
        // mywindow.footer.data.getId("decline");
        // mywindow.footer.data.getId("submit");
        return mywindow;
    },
    windowMySubmit_event() {
        var that = this;
        var isFullScreen = false;
        this.windowMySubmit.header.events.on("click", function (id) {
            switch (id) {
                case "fullscreen":
                    if (isFullScreen) {
                        that.windowMySubmit.header.data.update("fullscreen", { icon: "dxi dxi-arrow-expand" })
                        that.windowMySubmit.unsetFullScreen();
                    } else {
                        that.windowMySubmit.header.data.update("fullscreen", { icon: "dxi dxi-arrow-collapse" })
                        that.windowMySubmit.setFullScreen();
                    }
                    isFullScreen = !isFullScreen;
                    break;
                case "close":
                    that.windowMySubmit.hide();
                    break;
            }
        });
        this.windowMySubmit.footer.events.on("click", function (id) {
            if (id == "decline") {
                that.windowMySubmit.hide();
            } else if (id == "submit") {
                var articleids = Helpers.getSelectedIds_grid(that.gridMySubmit);
                var categoryids = that.listCourse.selection.getId();
                that.homeworkSubmit(articleids, categoryids);
            }
        });
    },
    windowMySubmit_reload() {
        this.layoutMySubmit = this.layoutMySubmit_create();
        this.layoutMySubmit_event();
        this.layoutMySubmit_reload();
        this.windowMySubmit.attach(this.layoutMySubmit)
    },
    CourseInformationDisplay(item) {

        return item.name;
    },
    HomeworkInformationDisplay(item) {
        return item.name;
    },
    htmlTheArticle_create() { },
    htmlTheArticle_event() { },
    htmlTheArticle_reload() {
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        var articleid = this.formMyHomeworkEdit.getItem('articleid').getValue()
        var createtime = this.formMyHomeworkEdit.getItem('createtime').getValue()
        // {MEDIALABEL} 替换为真实路径
        var reg = new RegExp("{MEDIALABEL}", "ig")

        content = content.replace(reg, '/storage/media/' +
            dayjs.unix(createtime).year() + '/' + (dayjs.unix(createtime).month() + 1) + '/' + dayjs.unix(createtime).date() + '/' + articleid + '/');

        var html = "<div class='mine-submit-preview'><div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div></div>";
        // 添加行号（在attachHTML前）
        var module = document.createElement("div");
        module.innerHTML = html;
        var blocks = module.querySelectorAll('pre code');
        blocks.forEach((block) => {
            hljs.highlightElement(block); // 版本12以上可能换为highlightElement
            block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
            block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
        });
        this.layoutMyHomeworkEdit.getCell("htmlTheArticle").attachHTML(module.innerHTML);
    },
    homeworkReserve() {
        var that = this
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var articleid = this.formMyHomeworkEdit.getItem("articleid").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        var parentId = this.listCourse.selection.getId()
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
        AjaxDHX.post("/MineManager/ArticleReserve/action", {
            title: title,
            content: content,
            articleid: articleid,
            parentId: parentId[0],
            _token: that.getCSRF(),
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    // that.windowSubmit_reload(res.data.article.id, res.data.article.createtime)
                    that.gridMySubmit.data.add(res.data);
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
    homeworkModify() {
        var that = this
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var articleid = this.formMyHomeworkEdit.getItem("articleid").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        if (title.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "标题不能为空，请输入标题",
                buttons: ["关闭"],
            });
        } else if (content.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "作业内容不能为空，请输入文章内容",
                buttons: ["关闭"],
            });
        }
        AjaxDHX.post("/MineManager/ArticleModify/action", {
            title: title,
            content: content,
            articleid: articleid,
            _token: that.getCSRF(),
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
    homeworkSubmit(articleids, categoryids) {
        var that = this;
        AjaxDHX.post("/MineManager/ArticleSubmit/action", {
            articleids: articleids[0],
            categoryids: categoryids[0],
            _token: that.getCSRF()
        }).then(function (res) {
            switch (res.type) {
                case 'success':
                    that.gridMySubmit.add(res.data);
                    break;

            }
        })
    },
    htmlMyHomework_create() { },
    htmlMyHomework_event() { },
    htmlMyHomework_reload(articleid) {
        var that = this
        AjaxDHX.get("/MineManager/HtmlTheArticle/action", {
            articleid: articleid
        }).then(function (res) {
            var barinfo = "<div style='padding: 0; overflow:scroll'><table style='text-align: center;'width=80%>" +
                "<tr>" +
                "<td><i class='iconfont icon-zuozhe'></i> " + res.data.creatorrealname + "</td>" +
                "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                "<td><i class='iconfont icon-dianzan'></i> " + res.data.likes + "</td>" +
                "<td><i class='iconfont icon-yinyong1'></i> " + res.data.cites + "</td>" +
                "<td><i class='iconfont icon-pinglun'></i> " + res.data.comments + "</td>" +
                "</tr></table></div>";
            var html = "<div class='discovery'><div class='title'>" + marked.parse(res.data.title) + "</div>" +
                "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                "<div class='lookup'>" + marked.parse(res.data.content) + "</div></div>";
            // 添加行号（在attachHTML前）
            var module = document.createElement("div");
            module.innerHTML = html;
            var blocks = module.querySelectorAll('pre code');
            blocks.forEach((block) => {
                hljs.highlightElement(block); // 版本12以上可能换为highlightElement
                block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
            });
            that.layoutMyHomework.getCell("HomeworkContent").attachHTML(module.innerHTML);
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
        })
    },
    htmlTheHomework_create() { },
    htmlTheHomework_event() { },
    htmlTheHomework_reload(categoryid) {
        var that = this
        AjaxDHX.get("/MineManager/HtmlTheCategory/action", {
            categoryid: categoryid
        }).then(function (res) {
            var barinfo = "<div style='padding: 0; overflow:scroll'><table style='text-align: center;'width=80%>" +
                "<tr>" +
                "<td><i class='iconfont icon-zuozhe'></i> " + res.data.creatorrealname + "</td>" +
                "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                "<td><i class='iconfont icon-dianzan'></i> " + res.data.likes + "</td>" +
                "<td><i class='iconfont icon-yinyong1'></i> " + res.data.cites + "</td>" +
                "<td><i class='iconfont icon-pinglun'></i> " + res.data.comments + "</td>" +
                "</tr></table></div>";
            var html = "<div class='discovery'><div class='title'>" + marked.parse(res.data.title) + "</div>" +
                "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                "<div class='lookup'>" + marked.parse(res.data.content) + "</div></div>";
            // 添加行号（在attachHTML前）
            var module = document.createElement("div");
            module.innerHTML = html;
            var blocks = module.querySelectorAll('pre code');
            blocks.forEach((block) => {
                hljs.highlightElement(block); // 版本12以上可能换为highlightElement
                block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
            });
            that.layoutMyHomework.getCell("HomeworkContent").attachHTML(module.innerHTML);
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
        })
    },

    addHomeWorks(courseid, data) {
        var that = this
        for (let i = 0; i < data.length; i++) {
            that.listCourse.data.add({ id: data[i].id, value: data[i].name, textColor: "blue" }, courseid)
        }
    },
    removeHomeWorks(data) {
        var that = this
        console.log(data)
        for (let i = 0; i < data.length; i++) {
            that.listCourse.data.remove(data[i].id)
        }
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
    getIdentity() {

    },
})

export {
    LayoutMineHomework
}