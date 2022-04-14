/* 我的文集 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Window as WindowDHX } from "dhx-suite-package";
import { Popup as PopupDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
import { LayoutLookup, rTime } from "../LookupManager/layoutLookup";


var LayoutMinemyalbums = ({
    // 0
    layoutMinemyalbums: null,
    // 1.1
    toolbarMyalbums: null,
    datatoolbarMyalbums: new TreeCollection(),
    // 1.2
    gridMyalbums: null,
    datagridMyalbums: new DataCollection(),
    // 2.1
    toolbarMyalbumcatalog: null,
    datatoolbarMyalbumcatalog: new TreeCollection(),
    // 2.2
    gridMyalbumcatalog: null,
    datagridMyalbumcatalog: new DataCollection(),
    formAlbumNew: null,
    formArticleAdd: null,
    dataListFormArticles: new DataCollection(),

    popupAlbumNew: null,
    popupArticleAdd: null,

    layoutArticleLookup: null,
    init(){
        // layoutMinemyalbums
        this.layoutMinemyalbums = this.layoutMinemyalbums_create()
        this.toolbarMyalbums = this.toolbarMyalbums_create()
        this.toolbarMyalbums_reload()
        this.toolbarMyalbums_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbums").attach(this.toolbarMyalbums)
        // gridMyalbums
        this.gridMyalbums = this.gridMyalbums_create()
        this.gridMyalbums_reload()
        this.gridMyalbums_event()
        this.layoutMinemyalbums.getCell("gridMyalbums").attach(this.gridMyalbums)
        this.paginationMyalbums = this.paginationMyalbums_create()
        this.layoutMinemyalbums.getCell("paginationMyalbums").attach(this.paginationMyalbums)
        // toolbarMyalbumcatalog        
        this.toolbarMyalbumcatalog = this.toolbarMyalbumcatalog_create()
        this.toolbarMyalbumcatalog_reload()
        this.toolbarMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbumcatalog").attach(this.toolbarMyalbumcatalog)
        // gridMyalbumcatalog
        this.gridMyalbumcatalog = this.gridMyalbumcatalog_create()
        this.gridMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("gridMyalbumcatalog").attach(this.gridMyalbumcatalog)
        this.paginationMyalbumcatalog = this.paginationMyalbumcatalog_create()
        this.layoutMinemyalbums.getCell("paginationMyalbumcatalog").attach(this.paginationMyalbumcatalog)
        return this.layoutMinemyalbums
    },
    reload(){
        this.gridMyalbums_reload()
    },
    layoutMinemyalbums_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "我创建的文集",
                    collapsable: true,
                    resizable: true,
                    type: "none",
                    rows: [{
                            id: "toolbarMyalbums"
                        },
                        {
                            id: "gridMyalbums"
                        },
                        {
                            id: "paginationMyalbums"
                        }
                    ],
                },
                {
                    header: "目录（双击查看）",
                    collapsable: true,
                    type: "none",
                    rows: [{
                            id: "toolbarMyalbumcatalog"
                        },
                        {
                            id: "gridMyalbumcatalog"
                        },
                        {
                            id: "paginationMyalbumcatalog"
                        }
                    ],
                },
            ]
        });
        return mylayout;
    },

    toolbarMyalbums_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyalbums,
        });
        return mytoolbar;
    },
    toolbarMyalbums_event() {
        var that = this;
        var myevents = that.toolbarMyalbums.events;
        myevents.on("click", function (id, e) {
            switch (id) {
                case "new":
                    that.formAlbumNew = that.formAlbumNew_create()
                    that.formAlbumNew_event()
                    that.popupAlbumNew = that.popupAlbumNew_create()
                    that.popupAlbumNew.attach(that.formAlbumNew)
                    that.popupAlbumNew.show(document.querySelector("[data-dhx-id=new]"));
                    break;
                case "delete":
                    var albumid = that.gridMyalbums.selection.getCell().row.id;
                    if(albumid.length != 0){
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除此文集吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.myalbumDelete(albumid);
                                that.gridMyalbums_reload();
                            }
                        })
                    }
                    break;
                case "refresh":
                    that.datagridMyalbums.removeAll()
                    that.datagridMyalbumcatalog.removeAll()
                    that.gridMyalbums_reload();
                    if(that.gridMyalbums.selection.getCell()!=undefined){
                        var albumid = that.gridMyalbums.selection.getCell().row.id;
                        that.gridMyalbumcatalog_reload(albumid);
                    }
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridMyalbums_reload(newValue);
                    break;
            }
        });
    },
    toolbarMyalbums_reload() {
        var that = this;
        var mydata = [
            {
                id: "new",
                icon: "dxi dxi-plus",
                value: "新建",
                count: 0,
            },
            {
                id: "delete",
                value: "删除",
                icon: "dxi dxi-delete"
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
                value: "刷新",
                icon: "dxi dxi-rotate-right"
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入查找关键字",
                tooltip:
                "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        that.datatoolbarMyalbums.parse(mydata);
    },
    gridMyalbums_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridMyalbums,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable:false,
                    template: function (text, row, col) {
                        return that.datagridMyalbums.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    editable: true,
                    id: "albumname",
                    header: [{ text: "文集名称", align: "center" }],
                    align: "left",
                },
                {
                    width: 45,
                    id: "detail",
                    sortable:false,
                    header: [{ text: "详细", align: "left" }],
                    htmlEnable: true,
                    template: function(){
                        return "<i id='myalbum_detail', class='dxi dxi-information-outline' style='cursor: pointer'></i>";
                    },
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMyalbums_event(){
        var that = this;
        var myselection = this.gridMyalbums.selection;
        myselection.events.on("AfterSelect", function(row, col){
            var selectobject = myselection.getCell();
            var id = selectobject.row.id;
            that.gridMyalbumcatalog_reload(id);
        });
    },
    gridMyalbums_reload(){
        var that = this;
        AjaxDHX.get("/mine/datagridMyalbums", {})
        .then(function (res) {
            switch (res.msgid) {
                case 100: // 验证器未通过
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                            header: field,
                            text: res.errs[field].join(""),
                            buttons: ["关闭"],
                        });
                    }
                    break;
                case 200: // 正常获取数据
                case 201: // 获取空数据
                    // MessageDHX({
                    //     text: res.msg,
                    //     expire: 1000,
                    // });
                    that.datagridMyalbums.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationMyalbums_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridMyalbums.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    toolbarMyalbumcatalog_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyalbumcatalog,
        });
        return mytoolbar;
    },
    toolbarMyalbumcatalog_event() {
        var that = this;
        var myevents = this.toolbarMyalbumcatalog.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridMyalbumcatalog);
            switch (id) {
                case "add":
                    if(that.gridMyalbums.selection.getCell() == undefined){ 
                        that.popupArticleAdd = that.popupArticleAdd_create()
                        that.popupArticleAdd.attachHTML("<div style='color: #0288d1;padding: 20px; font-size: 20px; color: 'blue'; text-align: center'>请先在左侧选中文集</div>")
                        that.popupArticleAdd.show(document.querySelector("[data-dhx-id=add]"));
                    }else{
                        that.formArticleAdd = that.formArticleAdd_create()
                        that.formArticleAdd_reload()
                        that.formArticleAdd_event()
                        that.popupArticleAdd = that.popupArticleAdd_create()
                        that.popupArticleAdd.attach(that.formArticleAdd)
                        that.popupArticleAdd.show(document.querySelector("[data-dhx-id=add]"));
                    }
                    break;
                case "delete":
                    var albumid = that.gridMyalbums.selection.getCell().row.id;
                    if(articleids.length != 0){
                        ConfirmDHX({
                            header: "确认取消",
                            text: "确定要取消收藏此文章吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.myalbumcatalogDelete(albumid, articleids);
                            }
                        })
                    }
                    break;
                case "refresh":
                    var albumid = that.gridMyalbums.selection.getCell().row.id;
                    that.datagridMyalbumcatalog.removeAll();
                    that.gridMyalbumcatalog_reload(albumid);
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                that.gridMyalbumcatalog_reload();
                break;
            }
        });
    },
    toolbarMyalbumcatalog_reload() {
        var that = this;
        var mydata = [
            {
              id: "add",
              icon: "dxi dxi-plus",
              value: "添加",
              count: 0,
            },
            {
                id: "delete",
                value: "取消收藏",
                icon: "dxi dxi-close"
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
                value: "刷新",
                icon: "dxi dxi-rotate-right"
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入查找关键字",
                tooltip:
                "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        that.datatoolbarMyalbumcatalog.parse(mydata);
    },
    gridMyalbumcatalog_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMyalbumcatalog,
            dragMode: "both",
            css: "dhx_layout-cell--no-border_left",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridMyalbumcatalog.getIndex(row.id) + 1;
                },
                },
                {
                    width: 70,
                    id: "creator",
                    header: [{ text: "作者", align: "left" }],
                    align: "left",
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "文章标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 45,
                    id: "detail",
                    header: [{ text: "详细", align: "left" }],
                    align: "center",
                    htmlEnable: true,
                    template: function(){
                        return "<i class='dxi dxi-information-outline' style='cursor: pointer'></i>";
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMyalbumcatalog_event(){
        var that = this;
        var myevents = this.gridMyalbumcatalog.events;
        myevents.on("cellDblClick", function(row,column,e){
                var id = row.id;
                var title = row.title;
                if(that.windowArticleLookup != undefined){
                    that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.layoutArticleLookup = LayoutLookup.layoutArticleLookup_create()
            that.reloadDetail(that.layoutArticleLookup, id);
            that.windowArticleLookup.attach(that.layoutArticleLookup);
            that.windowArticleLookup.show();
            
        });
    },
    gridMyalbumcatalog_reload(id){
        var that = this;
        AjaxDHX.get("/mine/datagridMyalbumcatalog", {albumid: id})
        .then(function (res) {
            switch (res.msgid) {
                case 100: // 验证器未通过
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                            header: field,
                            text: res.errs[field].join(""),
                            buttons: ["关闭"],
                        });
                    }
                    break;
                case 200: // 正常获取数据
                case 201: // 获取空数据
                    // MessageDHX({
                    //     text: res.msg,
                    //     expire: 1000,
                    // });
                    that.datagridMyalbumcatalog.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationMyalbumcatalog_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridMyalbumcatalog.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    windowArticleLookup_create(title){
        var mywindow = new WindowDHX({
            width: document.body.clientWidth * 0.8,
            height: document.body.clientHeight * 0.9,
            title: title,
            closable: true,
            movable: true,
            resizable: true,
            viewportOverflow:true
        });
        mywindow.scrollView.config.enable = true;
        return mywindow;
    },
    popupAlbumNew_create(){
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    formAlbumNew_create(){
        var myform = new FormDHX(null, {
            css: "dhx_widget--bg_white",
            width: "100%",
            height: "100%",
            padding: "10px 20px",
            rows: [
                {
                    name: "input",
                    type: "input",
                    inputType: "text",
                    label: "文集名称",
                    width: "200px", 
                    height: "70px",
                    require: true
                },
                {
                    label: "编辑简介",
                    name: "textarea",
                    type: "textarea",
                    placeholder: "建议填写",
                    height: "92px",
                },
                {
                    name: "checkbox",
                    type: "checkbox",
                    text: "设为我的隐私文集",
                    height: "30px",
                },
                {
                    name: "button",
                    type: "button",
                    full: true,
                    value: "确认",
                    align: "center"
                }
            ]
        })
        return myform;
    },
    formAlbumNew_event(){
        var that = this;
        var myevents = this.formAlbumNew.getItem("button").events;
        myevents.on("click", function(){
            var albumname = that.formAlbumNew.getItem("input").getValue();
            var remark = that.formAlbumNew.getItem("textarea").getValue();
            if(albumname.trim() == ''){
                AlertDHX({
                    header: "！！包含空字符串",
                    text: "文集名称不能为空，请输入文集名称",
                    buttons: ["关闭"],
                });
            }
            var isprivate = that.formAlbumNew.getItem("checkbox").getValue();
            AjaxDHX.post("/mine/myalbumNew", {
                albumname: albumname,
                isprivate: isprivate,
                remark: remark,
                _token: that.getCSRF()
            }).then(function (res) {
                switch (res.msgid) {
                    case 100: // 验证器未通过
                        var field;
                        for (field in res.errs) {
                            AlertDHX({
                                header: field,
                                text: res.errs[field].join(""),
                                buttons: ["关闭"],
                            });
                        }
                        break;
                    case 200: // 正常获取数据
                    case 201: // 获取空数据
                        that.gridMyalbums_reload();
                        MessageDHX({
                            text: res.msg,
                            expire: 1000,
                        });
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
        })
    },
    popupArticleAdd_create(){
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    formArticleAdd_create(){
        var myform = new FormDHX(null, {
            css: "dhx_widget--bg_white",
            width: "100%",
            height: "100%",
            padding: "10px 20px",
            rows: [
                {
                    name: "input",
                    type: "input",
                    inputType: "text",
                    label: "文章名称",
                    width: "300px", 
                    height: "70px",
                    require: true,
                    placeholder: "查询文章"
                },
                {
                    type: "container",
                    name: "container",
                    height: "210px",
                    width: "300px", 
                },
                {
                    name: "button",
                    type: "button",
                    value: "确认",
                    full: true
                },
            ]
        })
        return myform;
    },
    formArticleAdd_reload(){
        var that = this
        this.listFormArticles = this.listFormArticles_create()
        this.listFormArticles_reload()
        this.formArticleAdd.getItem("container").attach(that.listFormArticles)
    },
    formArticleAdd_event(){
        var that = this;
        this.formArticleAdd.getItem("input").events.on("input",function(value){
            that.dataListFormArticles.filter(function(item){
                return item.title.includes(value);
            });
        });
        this.formArticleAdd.getItem("button").events.on("click", function(){
            var albumid = that.gridMyalbums.selection.getCell().row.id;
            var articleids = that.listFormArticles.selection.getId();
            AjaxDHX.post("/mine/myalbumcatalogAdd", {
                albumid: albumid,
                articleids: articleids,
                _token: that.getCSRF(),
            })
            .then(function (res) {
                switch (res.msgid) {
                    case 100:
                        var field;
                        for (field in res.errs) {
                            AlertDHX({
                            text: res.errs[field].join(","),
                            buttons: ["关闭"],
                            });
                        }
                        break;
                    case 200:
                        MessageDHX({
                            text: res.msg,
                            expire: 1000,
                        });
                        that.gridMyalbumcatalog_reload(albumid);
                        break;
                    case 201:
                        AlertDHX({
                            text: res.msg,
                            buttons: ["关闭"],
                        });
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
        })
    },
    listFormArticles_create(){
        var mylist = new ListDHX(null, {
            multiselection: "ctrlClick",
            data: this.dataListFormArticles,
            height: "200px",
            template: function templateQuestions(item) {
                var tips = "作者：" + item.creator.realname + "，类别：" + item.category['0'].name + 
                "，创建时间：" + rTime(item.createtime) + "，修改时间：" + rTime(item.modifytime);
                var template = '<div class="list_item"><strong title="' + tips + '">' + item.title + "</strong></div>";
                return template;
            }
        })
        return mylist;
    },
    listFormArticles_reload(){
        var that = this;
        AjaxDHX.get("/articles", {})
        .then(function(res){
            that.dataListFormArticles.parse(res.data)
        })
    },
    reloadDetail: function (object, id) {
        var selectedQuestion = id;
        object.getCell("description").hide();
        var content = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            content = res.data["content"] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    myalbumDelete(albumid) {
        var that = this;
        AjaxDHX.delete("/mine/myalbumDelete", {
            albumid: albumid,
            _token: that.getCSRF(),
        })
        .then(function (res) {
            switch (res.msgid) {
                case 100:
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                        text: res.errs[field].join(","),
                        buttons: ["关闭"],
                        });
                    }
                    break;
                case 200:
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    // 删除数据
                    console.log("已删除文集" + albumid)
                    that.datagridMyalbums.remove(albumid);
                    that.datagridMyalbumcatalog.removeAll();
                    break;
                case 201:
                    AlertDHX({
                        text: res.msg,
                        buttons: ["关闭"],
                    });
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    myalbumcatalogDelete(albumid, articleids){
        var that = this;
        AjaxDHX.delete("/mine/myalbumcatalogDelete", {
            albumid: albumid,
            articleids: articleids,
            _token: that.getCSRF(),
        })
        .then(function (res) {
            switch (res.msgid) {
                case 100:
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                            text: res.errs[field].join(","),
                            buttons: ["关闭"],
                        });
                    }
                    break;
                case 200:
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    // 客户端删除数据
                    console.log("文集" + albumid +"已取消收藏文章" + articleids);
                    that.datagridMyalbumcatalog.remove(articleids);
                    break;
                case 201:
                    AlertDHX({
                        text: res.msg,
                        buttons: ["关闭"],
                    });
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

export{
    LayoutMinemyalbums
}