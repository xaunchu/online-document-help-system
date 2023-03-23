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

var LayoutMyHomework = ({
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
    datalistMyHomework:new DataCollection(),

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
            type:"line",
            cols: [
                {
                    header:"课程名称",
                    collapsable: true,
                    resizable: true,
                    width:"20%",
                    rows:[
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
                    header:"作业列表",
                    collapsable: true,
                    resizable: true,
                    collapsed: true,
                    id:"listMyHomework",
                    width:"20%"
                },
                {
                    id:"Homework",
                    width:"60%",
                    rows: [
                        {
                            id: "toolbarMyHomework",
                            height: "content",
                        },
                        {
                            header:"作业内容",
                            id: "HomeworkContent",
                            height: "content"
                        }
                    ]
                }
            ]
        })
        return mylayout;
    },
    layoutMyHomework_event() {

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
    },
    listCourse_create() {
        var that = this;
        var mylist =  new ListDHX(null, {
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
        myevents.on("click", function(id) {
            that.MyHomeworkGet(id);
        })
    },
    listCourse_reload() {
        AjaxDHX.get("/")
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
        var mylistcontent =  new ListDHX(null, {
            data: that.datalistMyHomework,
            template: that.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylistcontent;
    },
    listMyHomework_event() {
        
    },
    listMyHomework_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/MyCourses/action").then(
            function (res) {
                that.listCourse.data.parse(res.data)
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
        myevents.on("click", function(id) {
            switch(id) {
                case 'new':
                    that.windowMyHomeworkEdit_reload()
                    that.windowMyHomeworkEdit.show()
                    break;
                case 'delete':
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
            switch(id){
                case "fullscreen":
                    if (isFullScreen) {
                        that.windowMyHomeworkEdit.header.data.update("fullscreen", {icon: "dxi dxi-arrow-expand"})
                        that.windowMyHomeworkEdit.unsetFullScreen();
                    } else {
                        that.windowMyHomeworkEdit.header.data.update("fullscreen", {icon: "dxi dxi-arrow-collapse"})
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
            } else if (id == "accept"){
                var articleid = that.formMyHomeworkEdit.getItem("articleid").getValue()
                var createtime = that.formMyHomeworkEdit.getItem("createtime").getValue()
                if(articleid != "" && createtime != ""){
                    that.homeworkModify()
                }else{
                    that.homeworkReserve()
                }
            }
        });
    },
    windowMyHomeworkEdit_reload(articleid, createtime) {
        var that = this;
        if(articleid != undefined && createtime != undefined){
            // 保存后则保留，添加id并启动图片提交功能
            this.formMyHomeworkEdit.getItem("articleid").setValue(articleid)
            this.formMyHomeworkEdit.getItem("createtime").setValue(createtime)
            //this.fileForm.getItem("simplevault").enable()
        }else{
            this.layoutMyHomeworkEdit = this.layoutMyHomeworkEdit_create()
            this.layoutMyHomeworkEdit_event()
            this.layoutMyHomeworkEdit_reload()
            this.windowMyHomeworkEdit.attach(this.layoutMyHomeworkEdit)
            // 新建则清空所有
            this.formMyHomeworkEdit.getItem("articleid").setValue("")
            this.formMyHomeworkEdit.getItem("title").setValue("")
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
                    cols: [{
                        id: "articleid",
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
                        type:"spacer",
                    },
                    {
                        id:"title",
                        type: "input",
                        width: "100%",
                        require: true,
                        placeholder:"标题",
                    }]
                },
                {
                    type:"spacer",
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
        myform.getItem("articleid").hide();
        myform.getItem("createtime").hide();
        return myform;
    },
    formMyHomeworkEdit_event() {

    },
    formMyHomeworkEdit_reload() {

    },
    MyHomeworkGet(id) {
        var that = this;
        AjaxDHX.get("/MineManager/MyHomework/action", {
            courseid: id
        }).then(function(res) {
            switch(res.type) {
                case 'success':
                    that.listMyHomework.data.parse(res.data);
                    that.layoutMyHomework.getCell("listMyHomework").expand();
                    break;
            }
        });
    },
    CourseInformationDisplay(item) {
        
        return item.name;
    },
    HomeworkInformationDisplay(item) {
        return item.title;
    },
    htmlTheArticle_create(){},
    htmlTheArticle_event(){},
    htmlTheArticle_reload(){
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        var articleid = this.formMyHomeworkEdit.getItem('articleid').getValue()
        var createtime = this.formMyHomeworkEdit.getItem('createtime').getValue()
        // {MEDIALABEL} 替换为真实路径X
        var reg = new RegExp("{MEDIALABEL}", "ig")

        content = content.replace(reg, '/storage/media/'+
        dayjs.unix(createtime).year() + '/' + (dayjs.unix(createtime).month() + 1) + '/' + dayjs.unix(createtime).date() + '/' + articleid + '/');

        var html = "<div class='mine-submit-preview'><div class='title'>" + marked.parse(title) + "</div>" +
                        "<div class='lookup'>" + marked.parse(content) + "</div></div>";
        // 添加行号（在attachHTML前）
        var module = document.createElement("div");
        module.innerHTML = html;
        var blocks = module.querySelectorAll('pre code');
        blocks.forEach((block) => {
            hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
            block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
            block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
        });
        this.layoutMyHomeworkEdit.getCell("htmlTheArticle").attachHTML(module.innerHTML);
    },
    homeworkReserve(){
        var that = this
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var articleid = this.formMyHomeworkEdit.getItem("articleid").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        if(title.trim() == ''){
            AlertDHX({
                header: "！！包含空字符串",
                text: "标题不能为空，请输入标题",
                buttons: ["关闭"],
            });
        }else if(content.trim() == ''){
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
            _token: that.getCSRF(),
        }).then(function(res){
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.windowArticleSubmit_reload(res.data.article.id, res.data.article.createtime)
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
    homeworkModify(){
        var that = this
        var title = this.formMyHomeworkEdit.getItem("title").getValue()
        var articleid = this.formMyHomeworkEdit.getItem("articleid").getValue()
        var content = this.formMyHomeworkEdit.getItem("textareaEditor").getValue()
        if(title.trim() == ''){
            AlertDHX({
                header: "！！包含空字符串",
                text: "标题不能为空，请输入标题",
                buttons: ["关闭"],
            });
        }else if(content.trim() == ''){
            AlertDHX({
                header: "！！包含空字符串",
                text: "文章内容不能为空，请输入文章内容",
                buttons: ["关闭"],
            });
        }
        AjaxDHX.post("/MineManager/ArticleModify/action", {
            title: title,
            content: content,
            articleid: articleid,
            _token: that.getCSRF(),
        }).then(function(res){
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
    homeworkSubmit() {
        
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMyHomework = LayoutMyHomework.init();

export {
    layoutMyHomework
}