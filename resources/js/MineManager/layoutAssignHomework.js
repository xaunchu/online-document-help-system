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
} from "dhx-suite-package";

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

var LayoutAssignHomework = ({
    layoutAssignHomework: null,
    formAssignHomework: null,
    formHomeworkEdit: null,
    fileAssignHomework: null,

    formHomeworkDetails: null,

    windowAssignHomework: null,

    init() {
        this.windowAssignHomework = this.windowAssignHomework_create()
        this.windowAssignHomework_event()
        //this.windowAssignHomework_reload()
        return this.windowAssignHomework;
    },
    windowAssignHomework_create() {
        var mywindow = new WindowDHX({
            title: "编辑作业",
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
    windowAssignHomework_event() {
        var that = this;
        var isFullScreen = false;
        this.windowAssignHomework.header.events.on("click", function (id) {
            switch (id) {
                case "fullscreen":
                    if (isFullScreen) {
                        that.windowAssignHomework.header.data.update("fullscreen", { icon: "dxi dxi-arrow-expand" })
                        that.windowAssignHomework.unsetFullScreen();
                    } else {
                        that.windowAssignHomework.header.data.update("fullscreen", { icon: "dxi dxi-arrow-collapse" })
                        that.windowAssignHomework.setFullScreen();
                    }
                    isFullScreen = !isFullScreen;
                    break;
                case "close":
                    that.windowAssignHomework.hide();
                    break;
            }
        });
        this.windowAssignHomework.footer.events.on("click", function (id) {
            if (id == "decline") {
                that.windowAssignHomework.hide();
            } else if (id == "accept") {
                var categoryid = that.formAssignHomework.getItem("categoryid").getValue()
                var createtime = that.formAssignHomework.getItem("createtime").getValue()
                if (categoryid != "" && createtime != "") {
                    that.homeworkAssignModify(categoryid)
                } else {
                    that.homeworkAssignReserve()

                }
            }
        });
    },
    windowAssignHomework_reload(parentId, categoryid, createtime) {
        var that = this;
        if (categoryid != undefined && createtime != undefined) {
            // 保存后则保留，添加id并启动图片提交功能
            that.formAssignHomework.getItem("categoryid").setValue(categoryid)
            that.formAssignHomework.getItem("createtime").setValue(createtime)
            //this.fileForm.getItem("simplevault").enable()
        } else {
            that.layoutAssignHomework = this.layoutAssignHomework_create()
            that.layoutAssignHomework_event()
            that.layoutAssignHomework_reload()
            that.windowAssignHomework.attach(this.layoutAssignHomework)
            // 新建则清空所有
            that.formAssignHomework.getItem("parentId").setValue(parentId)
            that.formAssignHomework.getItem("categoryid").setValue("")
            that.formAssignHomework.getItem("name").setValue("")
            // this.fileForm.getItem("simplevault").clear();
            // this.fileForm.getItem("simplevault").disable();
            // this.datalistFiles.removeAll()
            that.layoutAssignHomework.getCell("htmlTheArticle").attachHTML("")
        }
    },
    layoutAssignHomework_create() {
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
                            id: "formAssignHomework",
                        },
                        {
                            header: "作业信息",
                            collapsable: true,
                            resizable: true,
                            id: "homeworkDetails"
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
            ]
        })
        return mylayout;
    },
    layoutAssignHomework_event() {


    },
    layoutAssignHomework_reload() {
        this.formAssignHomework = this.formAssignHomework_create()
        this.formAssignHomework_event()
        this.formAssignHomework_reload()
        this.layoutAssignHomework.getCell("formAssignHomework").attach(this.formAssignHomework)

        this.formHomeworkDetails = this.formHomeworkDetails_create()
        this.formHomeworkDetails_event()
        this.formAssignHomework_reload()
        this.layoutAssignHomework.getCell("homeworkDetails").attach(this.formHomeworkDetails)
    },
    formAssignHomework_create() {
        var myform = new FormDHX(null, {
            rows: [
                {
                    height: "content",
                    cols: [{
                        id: "categoryid",
                        type: "input",
                        width: "50",
                        value: ""
                    },
                    {
                        id: "parentId",
                        type: "input",
                        width: "",
                        value: "",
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
                        id: "name",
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
                    id: "content",
                    padding: "0px",
                    css: "textareaEditor",
                    type: "textarea",
                    placeholder: "在此开始...",
                    width: "100%",
                    height: "100%",
                }
            ]
        })
        myform.getItem("categoryid").hide();
        myform.getItem("createtime").hide();
        myform.getItem("parentId").hide();
        return myform;
    },
    formAssignHomework_event() {
        var that = this;
        this.formAssignHomework.getItem("name").events.on("input", function (value) {
            that.htmlTheArticle_reload()
        })
        this.formAssignHomework.getItem("content").events.on("input", function (value) {
            that.htmlTheArticle_reload()
        })
    },
    formAssignHomework_reload() {

    },
    formHomeworkDetails_create() {
        var myform = new FormDHX(null, {
            rows: [
                {
                    id: "startTime",
                    label: "开始日期",
                    type: "datepicker",
                },
                {
                    id: "deadline",
                    label: "截至日期",
                    type: "datepicker",
                },
                {
                    id: "remark",
                    label: "备注",
                    type: "input",
                    placeholder: "备注"
                }
            ]
        })
        return myform;
    },
    formHomeworkDetails_event() {

    },
    formHomeworkDetails_reload() {

    },
    htmlTheArticle_create() { },
    htmlTheArticle_event() { },
    htmlTheArticle_reload() {
        var title = this.formAssignHomework.getItem("name").getValue()
        var content = this.formAssignHomework.getItem("content").getValue()
        var categoryid = this.formAssignHomework.getItem('categoryid').getValue()
        var createtime = this.formAssignHomework.getItem('createtime').getValue()

        // {MEDIALABEL} 替换为真实路径X
        var reg = new RegExp("{MEDIALABEL}", "ig")

        content = content.replace(reg, '/storage/media/' +
            dayjs.unix(createtime).year() + '/' + (dayjs.unix(createtime).month() + 1) + '/' + dayjs.unix(createtime).date() + '/' + categoryid + '/');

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
        this.layoutAssignHomework.getCell("htmlTheArticle").attachHTML(module.innerHTML);
    },
    homeworkAssignModify() {

    },
    homeworkAssignReserve() {
        var that = this;
        var name = this.formAssignHomework.getItem("name").getValue()
        var content = this.formAssignHomework.getItem("content").getValue()
        var parentId = this.formAssignHomework.getItem("parentId").getValue()
        if (name.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "标题不能为空，请输入标题",
                buttons: ["关闭"],
            });
        } else if (content.trim() == '') {
            AlertDHX({
                header: "！！包含空字符串",
                text: "作业内容不能为空，请输入作业内容",
                buttons: ["关闭"],
            });
        }
        AjaxDHX.post("/MineManager/HomeworkAssignCreate/action", {
            name: name,
            content: content,
            parentId: parentId,
            _token: that.getCSRF()
        })
            .then(function (res) {
                switch (res.type) {
                    case 'success':
                        AlertDHX({
                            header: res.msg,
                            text: "作业创建成功，您可以添加附件了",
                            buttons: ["好的"],
                            buttonsAlignment: "right"
                        })
                        break;
                }
            })
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },

})

var WindowAssignHomework = LayoutAssignHomework.init();

export {
    LayoutAssignHomework,
    WindowAssignHomework,
}