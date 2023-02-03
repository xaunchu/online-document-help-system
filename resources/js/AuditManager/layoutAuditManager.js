import {
    Layout as LayoutDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
    ajax as AjaxDHX,
    Grid as GridDHX,
    Popup as PopupDHX,
    DataCollection,
    awaitRedraw as AwaitRedrawDHX,
    TreeCollection
} from "dhx-suite-package";
import { marked } from "marked";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { windowArticleModify, LayoutMineModify } from "../MineManager/layoutMineSubmit";
import "dayjs/locale/zh-cn";
import 'highlight.js/styles/atom-one-dark.css'
import { dropRightWhile } from "lodash";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
const hljs = require('highlight.js');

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

var LayoutAuditManager = ({
    //0
    layoutAuditManager: null,

    //1
    //1.1
    //1.1.1
    toolbarAudit: null,
    datatoolbarAudit: new TreeCollection(),
    //1.2
    //1.2.1
    gridArticles: null,
    datagridArticles: new DataCollection(),
    
    //2
    //2.1 HtmlTheArticle
    //2.2
    siderbarAudit: null,
    popupArticleKeywords: null,
    layoutArticleKeywords: null,

    toolbarArticleKeywords: null,
    gridArticleKeywords: null,
    datagridArticleKeywords: new DataCollection(),
    init(){
        this.layoutAuditManager = this.layoutAuditManager_create()
        this.layoutAuditManager_event()
        this.layoutAuditManager_reload()
        return this.layoutAuditManager;
    },

    //0
    layoutAuditManager_create() {
        var myout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    width: "30%",
                    header: "工作区",
                    rows: [
                        {
                            id: "toolbarAudit",
                            height: "content",
                            width: "content",
                        },
                        {
                            id: "gridArticles",
                        }
                    ],
                    resizable: true,
                    collapsable: true,
                },
                {
                    resizable: true,
                    cols: [
                        {
                            id: "htmlArticle",
                            padding: 20,
                        },
                        {
                            id: "siderbarAudit",
                            width: "10%",
                        }
                    ]
                    
                }
            ]
        })
        return myout;
    },
    layoutAuditManager_event() {

    },
    layoutAuditManager_reload() {
        //1.1.1
        this.toolbarAudit = this.toolbarAudit_create()
        this.toolbarAudit_event()
        this.toolbarAudit_reload()
        this.layoutAuditManager
            .getCell("toolbarAudit")
            .attach(this.toolbarAudit)
        //1.2.1
        this.gridArticles = this.gridArticles_create()
        this.gridArticles_event()
        this.gridArticles_reload()
        this.layoutAuditManager
            .getCell("gridArticles")
            .attach(this.gridArticles)
        this.siderbarAudit = this.siderbarAudit_create()
        this.siderbarAudit_event()
        this.siderbarAudit_reload()
        this.layoutAuditManager
            .getCell("siderbarAudit")
            .attach(this.siderbarAudit);
        this.popupArticleKeywords = this.popupArticleKeywords_create()
        this.popupArticleKeywords_event()
        this.popupArticleKeywords_reload()
        this.layoutArticleKeywords = this.layoutArticleKeywords_create()
        this.layoutArticleKeywords_event()
        this.layoutArticleKeywords_reload()
        this.popupArticleKeywords.attach(this.layoutArticleKeywords)
    },

    //1
    //1.1
    toolbarAudit_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            data: this.datatoolbarAudit,
        });
        return mytoolbar;
    },
    toolbarAudit_event() {
        var that = this;
        var myevents = that.toolbarAudit.events;
        myevents.on("inputChange", function (id, newvalue) {
            if (id == "search") {
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                that.gridArticles_reload(keywords);
            }
        });
        myevents.on("click", function(id, e){
            if(id == "applied" || id == "confirmed" || id == "reedited" || id == "rejected"){
                that.gridArticles.data.filter({
                    by: "status",
                    match: id,
                    compare: function(value, match, item) {
                        //console.log(item);
                        return value == id;
                    }
                },
                {
                    add: true,
                    smartFilter: true,
                })
            } else if(id == "Clear") {
                that.gridArticles_reload();
            }

        });
    },
    toolbarAudit_reload() {
        var mydata = [
            {
                id: "search",
                width:230,
                type: "input",
                icon: "dxi dxi-magnify",
                placeholder: "请输入关键字",
                tooltip: "通过关键字筛选"
            },
            {
                id: "clear",
                icon: "iconfont icon-qingchu",
                value: "清除"
            },
            {
                id: "filter",
                //icon: ""
                type: "selectButton",
                value: "文章状态",
                items: [
                    { value: "审核中", id: "applied" },
                    { value: "通过", id: "confirmed" },
                    { value: "不通过", id: "rejected" },
                    { value: "再编辑", id: "reedited" },
                    { value: "清空", id: "Clear"},
                ]
            }
        ];
        this.datatoolbarAudit.parse(mydata);
    },
    //1.2
    gridArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            multiselection: true,
            keyNavigation: true,
            data: this.datagridArticles,
            height: 40,
            headerRowHeight: 40,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    noHeader: true,
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return dayjs.unix(text).fromNow();
                    },
                },
                {
                    width: 120,
                    id: "status",
                    header: [{text: "文章状态"}],
                    align: "left",
                    htmlEnable: true,
                    template: function(text, row, col) {
                        switch(row.status) {
                            case 'confirmed':
                                return '<span class="mdi mdi-check"></span>';
                                break;
                            case 'applied':
                                return '<span class="mdi mdi-shield-search"></span>';
                                break;
                            case 'rejected':
                                return '<span class="mdi mdi-close"></span>';
                                break;
                            case 'reedited':
                                return '<span class="mdi mdi-eye-refresh"></span>';
                                break;
                        }
                    }
                }
            ]
        })
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridArticles_event() {
        var that = this;
        this.gridArticles.events.on("afterSelect", function(row){
            that.articlePreview(that.gridArticles, row.id)
        });
    },
    // gridArticles_reload() {
        
    // },
    gridArticles_reload(keywords) {
        var that = this;
        AjaxDHX.get("AuditManager/GridArticles/action", {keywords: keywords})
        .then(function(res) {
            that.gridArticles.data.parse(res.data);
        });
    },
    getSelectedIds_gridArticles() {
        return Helpers.getSelectedIds_grid(this.gridArticles);
    },

    //2
    //2.1
    htmlArticle_create() { },
    htmlArticle_event() { },
    htmlArticle_reload(articleid) {
        var that = this;
        that.layoutAuditManager.getCell("htmlArticle").attachHTML("")
        AjaxDHX.get("/AuditManager/HtmlArticle/action", {
            articleid: articleid
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    var barinfo = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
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
                        hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
                        block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                        block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
                    });
                    that.layoutAuditManager.getCell("htmlArticle").attachHTML(module.innerHTML);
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
        var objectList = [this.gridArticles];
        objectList.forEach(element => {
            if (element != object) {
                if (element.selection.getCell() != undefined) {
                    element.selection.removeCell()
                }
            }
        });
    },

    //2.2
    siderbarAudit_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
            collapsed: true,
            data: [
                {
                    id: "articleid",
                    value: "",
                },
                {
                    id: "confirming",
                    value: "通过",
                    icon: "dxi dxi-check"
                },
                {
                    id: "rejecting",
                    value: "不通过",
                    icon: "dxi dxi-close"
                },
                {
                    id: "reediting",
                    value: "再编辑",
                    icon: "dxi dxi-file-excel"
                },
                {
                    id: "withdraw",
                    value: "撤回操作",
                    icon: "dxi dxi-redo",
                    css: "sidebar_count"
                },
                {
                    id: "articleKeywords",
                    value: "审核备注",
                    icon: "dxi dxi-pencil",
                },
                {
                    type: "spacer"
                },
                {
                    id: "articleDownload",
                    value: "下载",
                    icon: "iconfont icon-xiazai2"
                }
            ]
        });
        mysidebar.hide("articleid")
        mysidebar.hide("author")
        return mysidebar;
    },

    siderbarAudit_event() {
        var that = this;
        var myevents = this.siderbarAudit.events;
        myevents.on("click", function (id){
            //var criteria = id;
            switch(id){
                case "articleKeywords":
                    var articleid = that.siderbarAudit.data.getItem("articleid").value;
                    that.layoutArticleKeywords_reload()
                    that.popupArticleKeywords.show(document.querySelector("[data-dhx-id=articleKeywords]"), {
                        centering: true,
                        auto: true,
                        mode: "left",
                        indent: 0
                    });
                    that.popupArticleKeywords.hide()
                    break;
            }
            AjaxDHX.post("/AuditManager/action", {
                criteria: id,
                articleid: that.siderbarAudit.data.getItem('articleid').value,
                _token: that.getCSRF()
            })
            .then(function(res) {
                // var articleid = that.siderbarAudit.data.getItem("articleid").value;
                // that.siderbarAudit_reload(articleid);
                switch(res.type) {
                    case "success":
                        that.gridArticles_reload();
                        break;
                }
            });
        })
    },

    siderbarAudit_reload(articleid) {
        var that = this;
        //that.siderbarAudit.data.getItem("articleid").value = articleid;
    },
    popupArticleKeywords_create(){
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleKeywords_event(){

    },
    popupArticleKeywords_reload(){

    },
    layoutArticleKeywords_create(){
        var mylayout = new LayoutDHX(null, {
            width: 200,
            height: 300,
            type: "line",
            rows:[
                {
                    id: "toolbarArticleKeywords",
                    height: 'content',
                },
                {
                    id: "gridArticleKeywords"
                },
            ]
        })
        return mylayout;
    },
    layoutArticleKeywords_event(){

    },
    layoutArticleKeywords_reload(){
        this.toolbarArticleKeywords = this.toolbarArticleKeywords_create()
        this.toolbarArticleKeywords_event()
        this.toolbarArticleKeywords_reload()
        this.layoutArticleKeywords.getCell('toolbarArticleKeywords').attach(this.toolbarArticleKeywords)
        this.gridArticleKeywords = this.gridArticleKeywords_create()
        this.gridArticleKeywords_event()
        this.gridArticleKeywords_reload()
        this.layoutArticleKeywords.getCell('gridArticleKeywords').attach(this.gridArticleKeywords)
    },
    toolbarArticleKeywords_create(){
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
    toolbarArticleKeywords_event(){
        
    },
    toolbarArticleKeywords_reload(){

    },
    gridArticleKeywords_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridArticleKeywords,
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
    gridArticleKeywords_event(){

    },
    gridArticleKeywords_reload(){
        var that = this;
        var articleid = this.siderbarAudit.data.getItem("articleid").value;
        AjaxDHX.get("/GridArticleKeywords/action", {articleid: articleid})
        .then(function(res){
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.datagridArticleKeywords.parse(res.data)
                    console.log(that.datagridArticleKeywords)
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        })
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutAuditManager = LayoutAuditManager.init()

export{
    layoutAuditManager,
}