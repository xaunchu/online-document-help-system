import {
    Layout as LayoutDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
    ajax as AjaxDHX,
    Grid as GridDHX,
    DataCollection,
    TreeCollection
} from "dhx-suite-package";
import { marked } from "marked";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { windowArticleModify, LayoutMineModify } from "../MineManager/layoutMineSubmit";
import "dayjs/locale/zh-cn";
import 'highlight.js/styles/atom-one-dark.css'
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
        var myevents = this.toolbarAudit.events;
        myevents.on("click", function(id, e){
            if(id == "viewing" || id == "confirmed" || id == "reedited" || id == "rejected"){
                var criteria = id;
                that.gridArticles_create();
                that.gridArticles_event();
                that.gridArticles_reload(criteria);
            }
            
        });
    },
    toolbarAudit_reload() {
        var mydata = [
            {
                id: "criteria",
                type: "selectButton",
                value: "正在审核",
                items: [
                    {value: "正在审核", id: "viewing"},
                    {value: "通过", id: "confirmed"},
                    {value: "再编辑", id: "reedited"},
                    {value: "拒绝", id: "rejected"},
                    {value: "我审核过的", id: "myaudit"}
                ]
            },
            {
                id: "withdraw",
                value: "撤回操作",
                type: "navItem",
                icon: "dxi dxi-rotate-right",
            },
            {
                id: "search",
                type: "input",
                icon: "dxi dxi-magnify",
                placeholder: "请输入关键字",
                tooltip: "通过关键字筛选"
            }
        ];
        this.datatoolbarAudit.parse(mydata);
    },
    //1.2
    gridArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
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
                // {
                //     autoWidth: true,
                //     id: "author",
                //     header: [{text: "作者", align: "left"}],
                //     align: "left",
                // },
                {
                    width: 100,
                    id: "createtime",
                    header: [{ text: "发布于", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return dayjs.unix(text).fromNow();
                    },
                },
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
    gridArticles_reload(criteria) {
        var that = this;
        AjaxDHX.get("/AuditManager/GridArticles/action", {criteria: criteria})
                .then(function(res){
                    that.gridArticles.data.parse(res.data);
                    });
        switch(criteria){
            case "confirmed":
                AjaxDHX.get("/AuditManager/GridArticlesconfirmed/action", {criteria: criteria})
                .then(function(res){
                    that.gridArticles.data.parse(res.data);
                    });
                break;
            case "reedited":
                AjaxDHX.get("/AuditManager/GridArticlesreedited/action", {criteria: criteria})
                .then(function(res){
                    that.gridArticles.data.parse(res.data);
                });
                break;
            case "rejected":
                AjaxDHX.get("/AuditManager/GridArticlesrejected/action", {criteria: criteria})
                .then(function(res){
                    that.gridArticles.data.parse(res.data);
                });
                break;
            case "viewing":
                AjaxDHX.get("/AuditManager/GridArticlesapplied/action", {criteria: criteria})
                .then(function(res){
                    that.gridArticles.data.parse(res.data);
                });
                break;
        }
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
                    // 存放此时打开的文章
                    id: "articleid",
                    value: ""
                },
                {
                    // 存放文章作者姓名
                    id: "author",
                    value: ""
                },
                {
                    id: "confirming",
                    value: "通过",
                    icon: "iconfont icon-dianzan"
                },
                {
                    id: "rejecting",
                    value: "不通过",
                    icon: "iconfont icon-shoucang"
                },
                {
                    id: "reediting",
                    value: "再编辑",
                    icon: "iconfont icon-fenxiang"
                },
                {
                    id: "withdraw",
                    value: "撤回操作",
                    icon: "iconfont icon-fenxiang",
                    css: "sidebar_count"
                },
                {
                    id: "content",
                    value: "审核备注",
                    icon: "iconfont icon-pinglun",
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
            if(id == "confiming" || id == "rejecting" || id == "reediting" || id == "withdraw")
                var criteria = id;
            AjaxDHX.post("/AuditManager/action", {
                criteria: criteria,
                articleid: that.siderbarAudit.data.getItem('articleid').value,
                _token: that.getCSRF()
            })
            .then(function(res) {
                // switch(res.type) {
                //     case "success":
                //         break;
                //     case "warning":
                //         break;
                //     case "error":
                //         break;
                // }
                var articleid = that.siderbarAudit.data.getItem("articleid").value;
                that.siderbarAudit_reload(articleid)
            });
        })
    },

    siderbarAudit_reload(articleid) {
        var that = this;
        that.siderbarAudit.data.getItem("articleid").value = articleid;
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