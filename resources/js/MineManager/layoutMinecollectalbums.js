// /* 我的文集 */
// import { DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
// import { Toolbar as ToolbarDHX } from "dhx-suite-package";
// import { Grid as GridDHX } from "dhx-suite-package";
// import { Window as WindowDHX } from "dhx-suite-package";
// import { Popup as PopupDHX } from "dhx-suite-package";
// import { Form as FormDHX } from "dhx-suite-package";
// import { List as ListDHX } from "dhx-suite-package";
// import { Pagination as PaginationDHX } from "dhx-suite-package";
// import {
//     alert as AlertDHX,
//     confirm as ConfirmDHX,
//     message as MessageDHX,
//     ajax as AjaxDHX,
// } from "dhx-suite-package";
// import { marked } from 'marked';
// import { LayoutLookup, rTime } from "../LookupManager/layoutLookup";

// var LayoutMinecollectalbums = ({
//     // 0
//     layoutMinecollectalbums: null,
//     // 1.1
//     toolbarCollectalbums: null,
//     datatoolbarCollectalbums: new TreeCollection(),
//     popupAlbumNewCollect: null,
//     formAlbumNewCollect: null,
//     dataListFormOthersalbums: new DataCollection(),
//     // 1.2
//     gridCollectalbums: null,
//     datagridCollectalbums: new DataCollection(),
//     // 2.1
//     toolbarCollectalbumcatalog: null,
//     datatoolbarCollectalbumcatalog: new TreeCollection(),
//     popupArticleAddTo: null,
//     formArticleAddTo: null,
//     dataListFormMyalbums: new DataCollection(),
//     // 2.2
//     gridCollectalbumcatalog: null,
//     datagridCollectalbumcatalog: new DataCollection(),

//     layoutArticleLookup: null,
//     init(){
//         // layoutMinecollectalbums
//         this.layoutMinecollectalbums = this.layoutMinecollectalbums_create()
//         // toolbarCollectalbums
//         this.toolbarCollectalbums = this.toolbarCollectalbums_create()
//         this.toolbarCollectalbums_reload()
//         this.toolbarCollectalbums_event()
//         this.layoutMinecollectalbums.getCell("toolbarCollectalbums").attach(this.toolbarCollectalbums)
//         // toolbarCollectalbumcatalog
//         this.toolbarCollectalbumcatalog = this.toolbarCollectalbumcatalog_create()
//         this.toolbarCollectalbumcatalog_reload()
//         this.toolbarCollectalbumcatalog_event()
//         this.layoutMinecollectalbums.getCell("toolbarCollectalbumcatalog").attach(this.toolbarCollectalbumcatalog)
//         // gridCollectalbums
//         this.gridCollectalbums = this.gridCollectalbums_create()
//         this.gridCollectalbums_reload()
//         this.gridCollectalbums_event()
//         this.layoutMinecollectalbums.getCell("gridCollectalbums").attach(this.gridCollectalbums)
//         this.paginationCollectalbums = this.paginationCollectalbums_create()
//         this.layoutMinecollectalbums.getCell("paginationCollectalbums").attach(this.paginationCollectalbums)
//         // gridCollectalbumcatalog
//         this.gridCollectalbumcatalog = this.gridCollectalbumcatalog_create()
//         this.gridCollectalbumcatalog_event()
//         this.layoutMinecollectalbums.getCell("gridCollectalbumcatalog").attach(this.gridCollectalbumcatalog)

//         this.paginationCollectalbumcatalog = this.paginationCollectalbumcatalog_create()
//         this.layoutMinecollectalbums.getCell("paginationCollectalbumcatalog").attach(this.paginationCollectalbumcatalog)
//         return this.layoutMinecollectalbums
//     },
//     reload(){
//         this.gridCollectalbums_reload()
//     },
//     layoutMinecollectalbums_create(){
//         var mylayout = new LayoutDHX(null, {
//             type: "line",
//             cols: [
//                 {
//                     header: "我收藏的文集",
//                     collapsable: true,
//                     resizable: true,
//                     type: "none",
//                     rows: [{
//                             id: "toolbarCollectalbums"
//                         },
//                         {
//                             id: "gridCollectalbums"
//                         },
//                         {
//                             id: "paginationCollectalbums"
//                         }
//                     ],
//                 },
//                 {
//                     header: "目录（双击查看）",
//                     collapsable: true,
//                     type: "none",
//                     rows: [{
//                         id: "toolbarCollectalbumcatalog"
//                         },
//                         {
//                         id: "gridCollectalbumcatalog"
//                         },
//                         {
//                         id: "paginationCollectalbumcatalog"
//                         }
//                     ],
//                 },
//                 // {
//                 //   id: "layoutCollectalbumsContent",
//                 // }
//             ]
//         });
//         return mylayout;
//     },
//     toolbarCollectalbums_create() {
//         var mytoolbar = new ToolbarDHX(null, {
//             css: "dhx_widget--bg_white",
//             navigationType: "pointer",
//             data: this.datatoolbarCollectalbums,
//         });
//         return mytoolbar;
//     },
//     toolbarCollectalbums_reload() {
//         var mydata = [
//             {
//               id: "insert",
//               icon: "dxi dxi-plus",
//               value: "添加收藏",
//               count: 0,
//             },
//             {
//                 id: "delete",
//                 value: "取消收藏",
//                 icon: "dxi dxi-close",
//                 count: 0,
//             },
//             {
//                 type: "separator",
//             },
//             {
//                 id: "refresh",
//                 value: "刷新",
//                 icon: "dxi dxi-rotate-right"
//             },
//             {
//                 type: "spacer",
//             },
//             {
//                 id: "keywords",
//                 type: "input",
//                 placeholder: "请输入查找关键字",
//                 tooltip:
//                 "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
//                 icon: "dxi dxi-magnify",
//             },
//         ];
//         this.datatoolbarCollectalbums.parse(mydata);
//     },
//     toolbarCollectalbums_event() {
//         var that = this;
//         var myevents = this.toolbarCollectalbums.events;
//         myevents.on("click", function (id, e) {
//             switch (id) {
//                 case "insert":
//                     that.formAlbumNewCollect = that.formAlbumNewCollect_create()
//                     that.formAlbumNewCollect_reload()
//                     that.formAlbumNewCollect_event()
//                     that.popupAlbumNewCollect = that.popupAlbumNewCollect_create()
//                     that.popupAlbumNewCollect.attach(that.formAlbumNewCollect)
//                     that.popupAlbumNewCollect.show(document.querySelector("[data-dhx-id=insert]"));
//                     break;
//                 case "delete":
//                     var albumids = that.getSelectedIds(that.gridCollectalbums);
//                     if(albumids.length != 0){
//                         ConfirmDHX({
//                             header: "确认取消",
//                             text: "确定要取消收藏此文集吗？",
//                             buttons: ["取消", "确认"],
//                         })
//                         .then(function(id){
//                             if(id){
//                                 that.collectalbumDelete(albumids);
//                             }
//                         })
//                     }
//                     break;
//                 case "refresh":
//                     that.datagridCollectalbums.removeAll()
//                     that.datagridCollectalbumcatalog.removeAll()
//                     that.gridCollectalbums_reload();
//                     if(that.gridCollectalbums.selection.getCell()!=undefined){
//                         var albumid = that.gridCollectalbums.selection.getCell().row.id;
//                         that.gridCollectalbumcatalog_reload(albumid);
//                     }
//                     break;
//             }
//         });
//         myevents.on("inputChange", function (id, newValue) {
//             switch (id) {
//                 case "keywords":
//                     that.gridCollectalbums_reload();
//                     break;
//             }
//         });
//     },
//     popupAlbumNewCollect_create(){
//         var mypopup = new PopupDHX({
//             css: "dhx_widget--bordered",
//         })
//         return mypopup;
//     },
//     formAlbumNewCollect_create(){
//         var myform = new FormDHX(null, {
//             css: "dhx_widget--bg_white",
//             width: "100%",
//             height: "100%",
//             padding: "10px 20px",
//             rows: [
//                 {
//                     name: "input",
//                     type: "input",
//                     inputType: "text",
//                     label: "文集名称",
//                     width: "300px",
//                     height: "70px",
//                     require: true,
//                     placeholder: "查询文集"
//                 },
//                 {
//                     type: "container",
//                     name: "container",
//                     height: "210px",
//                     width: "300px",
//                 },
//                 {
//                     name: "button",
//                     type: "button",
//                     value: "确认",
//                     full: true
//                 },
//             ]
//         })
//         return myform;
//     },
//     formAlbumNewCollect_reload(){
//         var that = this
//         this.listFormOthersalbums = this.listFormOthersalbums_create()
//         this.listFormOthersalbums_reload()
//         this.formAlbumNewCollect.getItem("container").attach(that.listFormOthersalbums)
//     },
//     formAlbumNewCollect_event(){
//         var that = this;
//         this.formAlbumNewCollect.getItem("input").events.on("input",function(value){
//             that.dataListFormOthersalbums.filter(function(item){
//                 return item.name.includes(value);
//             });
//         });
//         this.formAlbumNewCollect.getItem("button").events.on("click", function(){
//             var albumids = that.listFormOthersalbums.selection.getId();
//             console.log(albumids)
//             AjaxDHX.post("/mine/collectAlbumNewCollect", {
//                 albumids: albumids,
//                 _token: that.getCSRF(),
//             })
//             .then(function (res) {
//                 switch (res.msgid) {
//                     case 100:
//                         var field;
//                         for (field in res.errs) {
//                             AlertDHX({
//                             text: res.errs[field].join(","),
//                             buttons: ["关闭"],
//                             });
//                         }
//                         break;
//                     case 200:
//                         MessageDHX({
//                             text: res.msg,
//                             expire: 1000,
//                         });
//                         that.listFormOthersalbums_reload();
//                         that.gridCollectalbums_reload();
//                         break;
//                     case 201:
//                         AlertDHX({
//                             text: res.msg,
//                             buttons: ["关闭"],
//                         });
//                         break;
//                 }
//             })
//             .catch(function (err) {
//                 console.log(err);
//             });
//         })
//     },
//     listFormOthersalbums_create(){
//         var mylist = new ListDHX(null, {
//             multiselection: "ctrlClick",
//             data: this.dataListFormOthersalbums,
//             height: "200px",
//             template: function templateQuestions(item) {
//                 var tips = "作者：" + item.creator.realname + "，创建时间：" + rTime(item.createtime) + "，修改时间：" + rTime(item.modifytime);
//                 var template = '<div class="list_item"><strong title="' + tips + '">' + item.name + "</strong></div>";
//                 return template;
//             }
//         })
//         return mylist;
//     },
//     listFormOthersalbums_reload(){
//         var that = this;
//         AjaxDHX.get("/mine/othersAlbums", {})
//         .then(function(res){
//             that.dataListFormOthersalbums.parse(res.data)
//         })
//     },
//     gridCollectalbums_create(){
//         var that = this;
//         var mygrid = new GridDHX(null, {
//             selection: "row",
//             keyNavigation: true,
//             multiselection: true,
//             data: this.datagridCollectalbums,
//             dragMode: "both",
//             columns: [
//                 {
//                     width: 40,
//                     id: "cntr",
//                     header: [{ text: "No.", align: "left" }],
//                     align: "center",
//                     template: function (text, row, col) {
//                         return that.datagridCollectalbums.getIndex(row.id) + 1;
//                     },
//                 },
//                 {
//                     autoWidth: true,
//                     id: "albumname",
//                     header: [{ text: "文集名称", align: "left" }],
//                     align: "left",
//                 },
//                 {
//                     width: 45,
//                     id: "detail",
//                     header: [{ text: "详细", align: "left" }],
//                     align: "center",
//                     htmlEnable: true,
//                     template: function(){
//                         return "<i class='dxi dxi-information-outline' style='cursor: pointer'></i>";
//                     },
//                 },
//             ],
//         });
//         mygrid.scrollView.config.enable = true;
//         mygrid.scrollView.config.autoHide = false;
//         return mygrid;
//     },
//     gridCollectalbums_event(){
//         var that = this;
//         var myselection = this.gridCollectalbums.selection;
//         myselection.events.on("AfterSelect", function(row, col){
//             var selectobject = myselection.getCell();
//             var id = selectobject.row.id;
//             that.gridCollectalbumcatalog_reload(id);
//         });
//     },
//     gridCollectalbums_reload(){
//         var that = this;
//         var dataset = [];
//         AjaxDHX.get("/mine/datagridCollectalbums", {})
//           .then(function (res) {
//             switch (res.msgid) {
//               case 100: // 验证器未通过
//                 var field;
//                 for (field in res.errs) {
//                   AlertDHX({
//                     header: field,
//                     text: res.errs[field].join(""),
//                     buttons: ["关闭"],
//                   });
//                 }
//                 break;
//               case 200: // 正常获取数据
//               case 201: // 获取空数据
//                 for(let i = 0; i<res.data.length; ++i){
//                     let album = {
//                         // todo
//                         id: res.data[i].id,
//                         creator: res.data[i].creator.realname,
//                         albumname: res.data[i].name,
//                         createtime: rTime(res.data[i].createtime),
//                         modifytime: rTime(res.data[i].modifytime),
//                         keyword: "",
//                     }
//                     dataset.push(album)
//                 }
//                 that.datagridCollectalbums.parse(dataset);
//                 break;
//             }
//           })
//           .catch(function (err) {
//             console.log(err);
//           });
//     },
//     paginationCollectalbums_create(){
//         var mypagination = new PaginationDHX(null, {
//             data: this.gridCollectalbums.data
//         });
//         mypagination.setPageSize(20)
//         return mypagination;
//     },
//     toolbarCollectalbumcatalog_create() {
//         var mytoolbar = new ToolbarDHX(null, {
//             css: "dhx_widget--bg_white",
//             navigationType: "pointer",
//             data: this.datatoolbarCollectalbumcatalog,
//         });
//         return mytoolbar;
//     },
//     toolbarCollectalbumcatalog_event() {
//         var that = this;
//         var myevents = this.toolbarCollectalbumcatalog.events;
//         myevents.on("click", function (id, e) {
//             switch (id) {
//                 case "insert_to":
//                     if(that.gridCollectalbumcatalog.selection.getCell() == undefined){
//                         that.popupArticleAddTo = that.popupArticleAddTo_create()
//                         that.popupArticleAddTo.attachHTML("<div style='color: #0288d1;padding: 20px; font-size: 20px; color: 'blue'; text-align: center'>请先选中文章</div>")
//                         that.popupArticleAddTo.show(document.querySelector("[data-dhx-id=insert_to]"));
//                     }else{
//                         that.formArticleAddTo = that.formArticleAddTo_create()
//                         that.formArticleAddTo_reload()
//                         that.formArticleAddTo_event()
//                         that.popupArticleAddTo = that.popupArticleAddTo_create()
//                         that.popupArticleAddTo.attach(that.formArticleAddTo)
//                         that.popupArticleAddTo.show(document.querySelector("[data-dhx-id=insert_to]"));
//                     }
//                     break;
//                 case "delete":
//                     that.CollectalbumsDelete(albumids);
//                     break;
//                 case "refresh":
//                     var id = that.gridCollectalbums.selection.getCell().row.id;
//                     that.datagridCollectalbumcatalog.removeAll()
//                     that.gridCollectalbumcatalog_reload(id);
//                     break;
//             }
//             });
//             myevents.on("inputChange", function (id, newValue) {
//             switch (id) {
//                 case "keywords":
//                     that.gridMyalbumcatalog_reload();
//                     break;
//             }
//         });
//     },
//     toolbarCollectalbumcatalog_reload() {
//         var mydata = [
//             {
//                 id: "insert_to",
//                 icon: "dxi dxi-plus",
//                 value: "收藏至",
//                 count: 0,
//             },
//             {
//                 type: "separator",
//             },
//             {
//                 id: "refresh",
//                 value: "刷新",
//                 icon: "dxi dxi-rotate-right"
//             },
//             {
//                 type: "spacer",
//             },
//             {
//                 id: "keywords",
//                 type: "input",
//                 placeholder: "请输入查找关键字",
//                 tooltip:
//                 "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
//                 icon: "dxi dxi-magnify",
//             },
//         ];
//         this.datatoolbarCollectalbumcatalog.parse(mydata);
//     },
//     popupArticleAddTo_create(){
//         var mypopup = new PopupDHX({
//             css: "dhx_widget--bordered",
//         })
//         return mypopup;
//     },
//     formArticleAddTo_create(){
//         var myform = new FormDHX(null, {
//             css: "dhx_widget--bg_white",
//             width: "100%",
//             height: "100%",
//             padding: "10px 20px",
//             rows: [
//                 {
//                     type: "container",
//                     name: "container",
//                     height: "210px",
//                     width: "300px",
//                 },
//                 {
//                     name: "button",
//                     type: "button",
//                     value: "确认",
//                     full: true
//                 },
//             ]
//         })
//         return myform;
//     },
//     formArticleAddTo_reload(){
//         var that = this
//         this.listFormMyalbums = this.listFormMyalbums_create()
//         this.listFormMyalbums_reload()
//         this.formArticleAddTo.getItem("container").attach(that.listFormMyalbums)
//     },
//     formArticleAddTo_event(){
//         var that = this;
//         this.formArticleAddTo.getItem("button").events.on("click", function(){
//             var articleids = that.getSelectedIds(that.gridCollectalbumcatalog);
//             var albumid = that.listFormMyalbums.selection.getId();
//             AjaxDHX.post("/mine/collectArticleAddTo", {
//                 albumid: albumid,
//                 articleids: articleids,
//                 _token: that.getCSRF(),
//             })
//             .then(function (res) {
//                 switch (res.msgid) {
//                     case 100:
//                         var field;
//                         for (field in res.errs) {
//                             AlertDHX({
//                             text: res.errs[field].join(","),
//                             buttons: ["关闭"],
//                             });
//                         }
//                         break;
//                     case 200:
//                         MessageDHX({
//                             text: res.msg,
//                             expire: 1000,
//                         });
//                         break;
//                     case 201:
//                         AlertDHX({
//                             text: res.msg,
//                             buttons: ["关闭"],
//                         });
//                         break;
//                 }
//             })
//             .catch(function (err) {
//                 console.log(err);
//             });
//         })
//     },
//     listFormMyalbums_create(){
//         var mylist = new ListDHX(null, {
//             data: this.dataListFormMyalbums,
//             height: "200px",
//             template: function templateQuestions(item) {
//                 var tips = "创建时间：" + rTime(item.createtime) + "，修改时间：" + rTime(item.modifytime);
//                 var template = '<div class="list_item"><strong title="' + tips + '">' + item.name + "</strong></div>";
//                 return template;
//             }
//         })
//         return mylist;
//     },
//     listFormMyalbums_reload(){
//         var that = this;
//         AjaxDHX.get("/mine/myAlbums", {})
//         .then(function(res){
//             that.dataListFormMyalbums.parse(res.data)
//         })
//     },
//     gridCollectalbumcatalog_create(){
//         var that = this;
//         var mygrid = new GridDHX(null, {
//             selection: "row",
//             keyNavigation: true,
//             multiselection: true,
//             data: this.datagridCollectalbumcatalog,
//             dragMode: "both",
//             columns: [
//                 {
//                     width: 40,
//                     id: "cntr",
//                     header: [{ text: "No.", align: "left" }],
//                     align: "center",
//                     template: function (text, row, col) {
//                         return that.datagridCollectalbumcatalog.getIndex(row.id) + 1;
//                     },
//                 },
//                 {
//                     width: 70,
//                     id: "creator",
//                     header: [{ text: "作者", align: "left" }],
//                     align: "left",
//                 },
//                 {
//                     autoWidth: true,
//                     id: "title",
//                     header: [{ text: "文章标题", align: "left" }],
//                     align: "left",
//                 },
//                 {
//                     width: 45,
//                     id: "detail",
//                     header: [{ text: "详细", align: "left" }],
//                     align: "center",
//                     htmlEnable: true,
//                     template: function(){
//                         return "<i class='dxi dxi-information-outline' style='cursor: pointer'></i>";
//                     },
//                 },
//             ],
//         });
//         mygrid.scrollView.config.enable = true;
//         mygrid.scrollView.config.autoHide = false;
//         return mygrid;
//     },
//     gridCollectalbumcatalog_event(){
//         var that = this;
//         var myevents = this.gridCollectalbumcatalog.events;
//         myevents.on("cellDblClick", function(row,column,e){
//             var id = row.id;
//             var title = row.title;
//             if(that.windowArticleLookup != undefined){
//                 that.windowArticleLookup.hide();
//             }
//             that.windowArticleLookup = that.windowArticleLookup_create(title);
//             that.layoutArticleLookup = LayoutLookup.layoutArticleLookup_create()
//             that.reloadDetail(that.layoutArticleLookup, id);
//             that.windowArticleLookup.attach(that.layoutArticleLookup);
//             that.windowArticleLookup.show();
//         });
//     },
//     gridCollectalbumcatalog_reload(id){
//         var that = this;
//         AjaxDHX.get("/mine/datagridCollectalbumcatalog", {albumid: id})
//         .then(function (res) {
//             switch (res.msgid) {
//             case 100: // 验证器未通过
//                 var field;
//                 for (field in res.errs) {
//                     AlertDHX({
//                         header: field,
//                         text: res.errs[field].join(""),
//                         buttons: ["关闭"],
//                     });
//                 }
//                 break;
//             case 200: // 正常获取数据
//             case 201: // 获取空数据
//                 // MessageDHX({
//                 //     text: res.msg,
//                 //     expire: 1000,
//                 // });
//                 that.datagridCollectalbumcatalog.parse(res.data);
//                 break;
//             }
//         })
//         .catch(function (err) {
//             console.log(err);
//         });
//     },
//     paginationCollectalbumcatalog_create(){
//         var mypagination = new PaginationDHX(null, {
//             data: this.gridCollectalbumcatalog.data
//         });
//         mypagination.setPageSize(20)
//         return mypagination;
//     },
//     windowArticleLookup_create(title){
//         var mywindow = new WindowDHX({
//             width: document.body.clientWidth * 0.8,
//             height: document.body.clientHeight * 0.9,
//             title: title,
//             id: "submit_window",
//             closable: true,
//             movable: true,
//             resizable: true,
//             viewportOverflow:true
//         });
//         mywindow.scrollView.config.enable = true;
//         return mywindow;
//     },
//     reloadDetail: function (object, id) {
//         var selectedQuestion = id;
//         object.getCell("description").hide();
//         var content = "";
//         AjaxDHX.get("/article", {articleid: selectedQuestion})
//         .then(function (res) {
//             content = res.data["content"] // 文章内容
//             var contentHtml = marked.parse(content)
//             object.getCell("htmlTheArticle").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
//         })
//         .catch(function (err) {
//             console.log(err);
//         });
//     },
//     getSelectedIds(object) {
//         var ids = [];
//         var cells = object.selection.getCells();
//         for (var i = 0; i < cells.length; i++) {
//             ids.push(cells[i].row.id);
//         }
//         return ids;
//     },
//     collectalbumDelete(albumids){
//         var that = this;
//         AjaxDHX.delete("/mine/collectalbumDelete", {
//             albumids: albumids,
//             _token: that.getCSRF(),
//         })
//         .then(function (res) {
//             switch (res.msgid) {
//                 case 100:
//                     var field;
//                     for (field in res.errs) {
//                         AlertDHX({
//                             text: res.errs[field].join(","),
//                             buttons: ["关闭"],
//                         });
//                     }
//                     break;
//                 case 200:
//                     MessageDHX({
//                         text: res.msg,
//                         expire: 1000,
//                     });
//                     // 客户端删除数据
//                     that.datagridCollectalbumcatalog.removeAll();
//                     that.datagridCollectalbums.remove(albumids);
//                     break;
//                 case 201:
//                     AlertDHX({
//                         text: res.msg,
//                         buttons: ["关闭"],
//                     });
//                 break;
//             }
//         })
//         .catch(function (err) {
//             console.log(err);
//         });
//     },
//     getCSRF() {
//         return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
//     },
// })


// export{
//     LayoutMinecollectalbums
// }
