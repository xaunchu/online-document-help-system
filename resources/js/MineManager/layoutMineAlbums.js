/* 文集 */
import { DataCollection,
    Layout as LayoutDHX,
    TreeCollection,
    Toolbar as ToolbarDHX,
    List as ListDHX,
    Grid as GridDHX,
    Form as FormDHX,
    Popup as PopupDHX,
    Pagination as PaginationDHX,
    Tabbar as TabbarDHX,
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);


var LayoutMineAlbums = ({
    // 0
    layoutMineAlbums: null,
    // 1.1
    toolbarAlbums: null,
    datatoolbarAlbums: new TreeCollection(),
    // 1.2
    gridAlbums: null,
    datagridAlbums: new DataCollection(),
    // 2
    tabbarAlbum: null,
    layoutCatalog: null,
    layoutPreview: null,
    // 2.1.1
    toolbarAlbumcatalog: null,
    datatoolbarAlbumcatalog: new TreeCollection(),
    // 2.1.2
    gridAlbumcatalog: null,
    datagridAlbumcatalog: new DataCollection(),
    formAlbumNew: null,
    formArticleAdd: null,
    datagridFormArticles: new DataCollection(),
    // 2.2
    popupAlbumNew: null,
    popupArticleAdd: null,
    sidebarAlbumtools: null, //todo
    init(){
        // layoutMineAlbums
        this.layoutMineAlbums = this.layoutMineAlbums_create()
        this.layoutMineAlbums_event()
        this.layoutMineAlbums_reload()
        return this.layoutMineAlbums
    },
    reload(){
        this.toolbarAlbums_reload()
        this.gridAlbums_reload()
        this.toolbarAlbumcatalog_reload()
    },
    layoutMineAlbums_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "文集",
                    resizable: true,
                    collapsable: true,
                    type: "none",
                    rows: [{
                            id: "toolbarAlbums"
                        },
                        {
                            id: "gridAlbums"
                        },
                        {
                            id: "paginationAlbums"
                        }
                    ],
                },
                {
                    id: "tabbarAlbum",
                    width: "50%"
                },
            ]
        });

        return mylayout;
    },
    layoutMineAlbums_event(){

    },
    layoutMineAlbums_reload(){
        // toolbarAlbums
        this.toolbarAlbums = this.toolbarAlbums_create()
        this.toolbarAlbums_event()
        this.toolbarAlbums_reload()
        this.layoutMineAlbums.getCell("toolbarAlbums").attach(this.toolbarAlbums)
        // gridAlbums
        this.gridAlbums = this.gridAlbums_create()
        this.gridAlbums_event()
        this.gridAlbums_reload()
        this.layoutMineAlbums.getCell("gridAlbums").attach(this.gridAlbums)
        this.paginationAlbums = this.paginationAlbums_create()
        this.paginationAlbums_event()
        this.paginationAlbums_reload()
        this.layoutMineAlbums.getCell("paginationAlbums").attach(this.paginationAlbums)
        // tabbarAlbum
        this.layoutCatalog = this.layoutCatalog_create()
        this.layoutCatalog_event()
        this.layoutCatalog_reload()
        this.layoutPreview = this.layoutPreview_create()
        this.layoutPreview_event()
        this.layoutPreview_reload()
        this.tabbarAlbum = this.tabbarAlbum_create()
        this.tabbarAlbum_event()
        this.tabbarAlbum_reload()
        this.layoutMineAlbums.getCell("tabbarAlbum").attach(this.tabbarAlbum)
        // 右侧目录先创建没有数据的框架，数据加载在gridAlbums的click事件中
        // toolbarAlbumcatalog
        this.toolbarAlbumcatalog = this.toolbarAlbumcatalog_create()
        this.toolbarAlbumcatalog_event()
        this.toolbarAlbumcatalog_reload()
        this.layoutCatalog.getCell("toolbarAlbumcatalog").attach(this.toolbarAlbumcatalog)
        // gridAlbumcatalog
        this.gridAlbumcatalog = this.gridAlbumcatalog_create()
        this.gridAlbumcatalog_event()
        this.layoutCatalog.getCell("gridAlbumcatalog").attach(this.gridAlbumcatalog)
        this.paginationAlbumcatalog = this.paginationAlbumcatalog_create()
        this.paginationAlbumcatalog_event()
        this.layoutCatalog.getCell("paginationAlbumcatalog").attach(this.paginationAlbumcatalog)
    },
    tabbarAlbum_create(){
        var that = this;
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            // tabHeight: "36px",
            tabAlign: "middle",
            activeTab: "Catalog",
            views: [
                {   id:"Catalog", tab: "目录" },
                {   id:"Preview", tab: "预览" },
            ]
        });
        return mytabbar;
    },
    tabbarAlbum_event(){

    },
    tabbarAlbum_reload(){
        var mytabbar = this.tabbarAlbum
        mytabbar.getCell("Catalog").attach(this.layoutCatalog)
        mytabbar.getCell("Preview").attach(this.layoutPreview)
    },
    layoutCatalog_create(){
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows: [{
                    id: "toolbarAlbumcatalog"
                },
                {
                    id: "gridAlbumcatalog"
                },
                {
                    id: "paginationAlbumcatalog"
                }
            ],
        })
        return mylayout;
    },
    layoutCatalog_event(){

    },
    layoutCatalog_reload(){

    },
    layoutPreview_create(){
        var mylayout = new LayoutDHX(null, {
            type:  "line",
            rows:[
            {
                id: "lookup_content",
                resizable: true,
                cols: [
                    {
                        id: "htmlTheArticle",
                        padding: 20,
                    },
                    {
                        id: "lookup_righttool",
                        width:"content",
                    }
                ]
            }]
        })
        return mylayout;
    },
    layoutPreview_event(){
        var mylayout = new LayoutDHX(null, {
            type:  "line",
            rows:[
            {
                id: "lookup_content",
                resizable: true,
                cols: [
                    {
                        id: "htmlTheArticle",
                        padding: 20,
                    },
                    {
                        id: "lookup_righttool",
                        width:"content",
                    }
                ]
            }]
        })
        return mylayout;
    },
    layoutPreview_reload(){

    },
    toolbarAlbums_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarAlbums,
        });
        return mytoolbar;
    },
    toolbarAlbums_event() {
        var that = this;
        var myevents = that.toolbarAlbums.events;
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
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    var albumIsMine = that.gridAlbums.selection.getCell().row.isMine;
                    if(albumid.length != 0){
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除或取消收藏这些文集吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                if(albumIsMine){
                                    that.myalbumDelete(albumid);
                                }else{
                                    that.myalbumDiscard(albumid);
                                }
                                that.gridAlbums_reload();
                            }
                        })
                    }
                    break;
                case "refresh":
                    that.datagridAlbums.removeAll()
                    that.datagridAlbumcatalog.removeAll()
                    that.gridAlbums_reload();
                    if(that.gridAlbums.selection.getCell()!=undefined){
                        var albumid = that.gridAlbums.selection.getCell().row.id;
                        that.gridAlbumcatalog_reload(albumid);
                    }
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridAlbums_reload(newValue);
                    break;
            }
        });
    },
    toolbarAlbums_reload() {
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
        that.datatoolbarAlbums.parse(mydata);
    },
    gridAlbums_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridAlbums,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridAlbums.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 40,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable: false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                        : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                {
                    autoWidth: true,
                    editable: true,
                    id: "albumname",
                    header: [{ text: "文集名称", align: "center" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.name;
                    },
                },
                {
                    width: 75,
                    id: "createtime",
                    sortable: false,
                    header: [{ text: "创建日期", align: "center" }],
                    align: "center",
                    template: function(text, row, col){
                        return that.getDateFromNow(row.createtime);
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridAlbums_event(){
        var that = this;
        var myevents = this.gridAlbums.events;
        myevents.on("cellClick", function(row, col){
            var albumid = row.id
            var albumIsMine = row.isMine
            if(albumIsMine){
                that.toolbarAlbumcatalog.enable("add")
                that.toolbarAlbumcatalog.enable("delete")
            }else{
                that.toolbarAlbumcatalog.disable("add")
                that.toolbarAlbumcatalog.disable("delete")
            }
            that.gridAlbumcatalog_reload(albumid);
        });
    },
    gridAlbums_reload(newValue = ""){
        var that = this;
        AjaxDHX.get("/MineManager/datagridAlbums", {})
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
                    that.datagridAlbums.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationAlbums_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridAlbums.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    paginationAlbums_event(){

    },
    paginationAlbums_reload(){

    },
    toolbarAlbumcatalog_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarAlbumcatalog,
        });
        return mytoolbar;
    },
    toolbarAlbumcatalog_event() {
        var that = this;
        var myevents = this.toolbarAlbumcatalog.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridAlbumcatalog);
            switch (id) {
                case "add":
                    if(that.gridAlbums.selection.getCell() == undefined){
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
                    var albumid = that.gridAlbums.selection.getCell().row.id;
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
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    that.datagridAlbumcatalog.removeAll();
                    that.gridAlbumcatalog_reload(albumid);
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridAlbumcatalog_reload();
                    break;
            }
        });
    },
    toolbarAlbumcatalog_reload() {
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
                value: "删除",
                icon: "dxi dxi-close"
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
        that.datatoolbarAlbumcatalog.parse(mydata);
    },
    gridAlbumcatalog_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridAlbumcatalog,
            dragMode: 'both',
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridAlbumcatalog.getIndex(row.id) + 1;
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
                    id: "createtime",
                    header: [{ text: "详细", align: "left" }],
                    align: "center",
                    htmlEnable: true,
                    template: function(text, row, col){
                        return that.getDateFromNow(row.createtime);
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridAlbumcatalog_event(){
        var myevents = this.gridAlbumcatalog.events;
        myevents.on("afterRowDrag", function(data, events) {
            console.log(data) // todo
        });
    },
    gridAlbumcatalog_reload(albumid){
        var that = this;
        AjaxDHX.get("/MineManager/datagridAlbumcatalog", {albumid: albumid})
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
                    that.datagridAlbumcatalog.parse(res.data);
                    that.reloadAlbumDetail(that.layoutPreview, albumid)
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationAlbumcatalog_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridAlbumcatalog.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    paginationAlbumcatalog_event(){

    },
    paginationAlbumcatalog_reload(){

    },
    popupAlbumNew_create(){
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupAlbumNew_event(){

    },
    popupAlbumNew_reload(){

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
                    width: "300px",
                    height: "70px",
                    require: true
                },
                {
                    label: "编辑简介",
                    name: "textarea",
                    type: "textarea",
                    placeholder: "建议填写",
                    height: "133px",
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
            AjaxDHX.post("/MineManager/myalbumNew", {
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
                        that.gridAlbums_reload();
                        that.popupAlbumNew.hide();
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
    formAlbumNew_reload(){

    },
    popupArticleAdd_create(){
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleAdd_event(){

    },
    popupArticleAdd_reload(){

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
                    height: "300px",
                    width: "300px",
                    padding: "0px 0px 13px 0px",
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
    formArticleAdd_event(){
        var that = this;
        this.formArticleAdd.getItem("input").events.on("input",function(value){
            that.datagridFormArticles.filter(function(item){
                return item.title.includes(value);
            });
        });
        this.formArticleAdd.getItem("button").events.on("click", function(){
            var albumid = that.gridAlbums.selection.getCell().row.id;
            var articleids = that.getSelectedIds(that.gridFormArticles)
            AjaxDHX.post("/MineManager/myalbumcatalogAdd", {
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
                    case 201:
                        MessageDHX({
                            text: res.msg,
                            expire: 1000,
                        });
                        that.gridAlbumcatalog_reload(albumid);
                        that.popupArticleAdd.hide();
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
        })
    },
    formArticleAdd_reload(){
        var that = this
        this.gridFormArticles = this.gridFormArticles_create()
        this.gridFormArticles_event()
        this.gridFormArticles_reload()
        this.formArticleAdd.getItem("container").attach(that.gridFormArticles)
    },
    gridFormArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridFormArticles,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridFormArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 30,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable:false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                        : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.title
                    },
                },
            ],
        });
        return mygrid;
    },
    gridFormArticles_event(){

    },
    gridFormArticles_reload() {
        var that = this;
        var albumid = that.gridAlbums.selection.getCell().row.id;
        AjaxDHX.get("/MineManager/datagridArticlesNotInclude", {albumid: albumid})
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
                    that.datagridFormArticles.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    reloadAlbumDetail: function (object, albumid) {
        var that = this;
        object.getCell("htmlTheArticle").attachHTML("");
        var fullHtml = ""
        AjaxDHX.get("/MineManager/albumPreview", {albumid: albumid})
        .then(function(res){
            let albumDescription = "<div style='padding: 0; overflow:hidden'><table  style='text-align: center;' width=80%>" +
                "<tr>" +
                "<td><i class='iconfont icon-zuozhe'></i> " + res.data['creator'] + "</td>" +
                "<td><i class='iconfont icon-shijian'></i> " + that.getDateFromNow(res.data["createtime"]) + "</td>" +
                "<td><i class='iconfont icon-dianzan'></i> " + res.data['likeNum'] + "</td>" +
                "<td><i class='iconfont icon-shoucang'></i> " + res.data['collectNum'] + "</td>" +
                "<td><i class='iconfont icon-pinglun'></i> " + res.data['commentNum'] + "</td>" +
                // "<td><i class='iconfont icon-fabu'></i></td><td>" + that.getDateFromNow(res.data["modifytime"]) + "</td>" +
                // "<td><i class='iconfont icon-备注'> " + res.data['remark'] + "</td>" +
                "</tr></table></div>";
            fullHtml = fullHtml + "<div class='albumname'>" + marked.parse(res.data['name']) + "</div>" +
            "<div class='description'>" + marked.parse(albumDescription) + "</div>";
            for(let i=0; i<res.data['articles'].length; ++i){
                let title = res.data['articles'][i]["title"]
                let description = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
                "<tr>" +
                "<td><i class='iconfont icon-zuozhe'></i> " + res.data['articles'][i]['author'] + "</td>" +
                "<td><i class='iconfont icon-shijian'></i> " + that.getDateFromNow(res.data['articles'][i]["createtime"]) + "</td>" +
                "<td><i class='iconfont icon-dianzan'></i> " + res.data['articles'][i]['likeNum'] + "</td>" +
                "<td><i class='iconfont icon-yinyong1'></i> " + res.data['articles'][i]['citeNum'] + "</td>" +
                "<td><i class='iconfont icon-pinglun'></i> " + res.data['articles'][i]['commentNum'] + "</td>" +
                // "<td><i class='iconfont icon-fabu'></i> " + that.getDateFromNow(res.data['articles'][i]["modifytime"]) + "</td>" +
                "</tr></table></div>";
                let content = res.data['articles'][i]["content"]
                fullHtml = fullHtml + "<div class='split'></div>" +
                "<div class='title'>" + marked.parse(title) + "</div>" +
                "<div class='description'>" + marked.parse(description) + "</div>" +
                "<div class='lookup'>" + marked.parse(content) + "</div>"
            }
            object.getCell("htmlTheArticle").attachHTML(fullHtml)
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
    myalbumDelete(albumid) {
        var that = this;
        AjaxDHX.delete("/MineManager/myalbumDelete", {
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
                    that.datagridAlbums.remove(albumid);
                    that.datagridAlbumcatalog.removeAll();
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
    myalbumDiscard(albumid) {
        var that = this;
        AjaxDHX.delete("/MineManager/myalbumDiscard", {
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
                    console.log("已取消收藏文集" + albumid)
                    that.datagridAlbums.remove(albumid);
                    that.datagridAlbumcatalog.removeAll();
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
        AjaxDHX.delete("/MineManager/myalbumcatalogDelete", {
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
                    that.datagridAlbumcatalog.remove(articleids);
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
    getDateFromNow(dateUTC) {
        return dayjs(dateUTC).fromNow();
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMineAlbums = LayoutMineAlbums.init()

export{
    layoutMineAlbums
}
