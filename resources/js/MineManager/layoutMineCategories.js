/* 查看 */
import 'default-passive-events';
import { DataCollection, 
         Layout as LayoutDHX,
         Menu as MenuDHX,
         ContextMenu,
} from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import { ajax as AjaxDHX } from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import { TreeCollection } from 'dhx-suite-package';
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

var LayoutMineCategories = ({
    // 0
    layoutMineCategories: null,
    // 1
    gridMyCategories: null,
    paginationMyCategories: null,
    // 2
    gridArticlesCategories: null,
    datagridArticlesCategories: new DataCollection(),

    menuMyCategories: null,

    // treeMyCategories: null,
    // datatreeMyCategories: TreeCollection(),

    init(){
        // layout
        this.layoutMineCategories = this.layoutMineCategories_create()
        this.layoutMineCategories_event()
        this.layoutMineCategories_reload()
        return this.layoutMineCategories;

    },
    reload(){
        this.gridMyCategories_reload()
    },
    layoutMineCategories_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    id: "gridMyCategories",
                    header: "我的类别",
                    width: "40%",
                    resizable: true,
                },
                {
                    resizable: true,
                    header: "我的文章",
                    id: "gridArticlesCategories",
                }
            ]
        });
        return mylayout;
    },
    layoutMineCategories_event(){

    },
    layoutMineCategories_reload(){
        // CategoriesgirdMyCategories
        this.gridMyCategories = this.gridMyCategories_create()
        this.gridMyCategories_event()
        this.gridMyCategories_reload()
        
        this.layoutMineCategories.getCell("gridMyCategories").attach(this.gridMyCategories)
        // gridArticlesCategories
        this.gridArticlesCategories = this.gridArticlesCategories_create()
        this.gridArticlesCategories_event()
        this.layoutMineCategories.getCell("gridArticlesCategories").attach(this.gridArticlesCategories)

        this.menuMyCategories = this.menuMyCategories_create();
        this.menuMyCategories_event();
        this.menuMyCategories_reload();
    },
    gridMyCategories_create(){
        var mytreegrid = new TreeGridDHX("tree", {
            width: "100%",
            selection: "row",
            dragMode: 'both',
            columns: [
                {
                    id: "name/title",
                    autoWidth:true,
                    header: [{ text: "类别/文章" }],
                    template: function (text, row, col) {
                        if(row.value.name)
                            return row.value.name;
                        else
                            return row.value.title;
                    },
                },
                {
                    id: "author",
                    autoWidth: true,
                    header: [{ text: "作者"}],
                    template: function (text, row, col) {
                        return row.value.creatoruuid;
                    },
                }
            ],
        });
        return mytreegrid;
    },
    gridMyCategories_event(){
        var that = this;
        var myevents = this.gridMyCategories.events;
        myevents.on("cellClick", function(row, col, e){
            that.gridArticlesCategories_reload(row.id)
        })
        myevents.on("afterEditStart", function(row, col, editorType) {

        })
        myevents.on("afterEditEnd", function(value, row, column) {
            AjaxDHX.post("")
        })
    },
    gridMyCategories_reload(){
        // const dataset = [];
        // const obj = {
        //     id: "myarticle",
        //     name: "我的文章",
        // };
        // dataset.push(obj);
        var that = this;
        AjaxDHX.get("/MineManager/treeMyCategories/action")
        .then(function(res){
            that.gridMyCategories.data.parse(res.data);
        })
        //console.log(that.gridMyCategories.data)
        //this.gridMyCategories.data.parse(dataset);
    },
    gridArticlesCategories_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            dragMode: 'both',
            data: this.datagridArticlesCategories,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridArticlesCategories.getIndex(row.id) + 1;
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
                // {
                //     width: 100,
                //     id: "category",
                //     header: [{ text: "类别", align: "left" }],
                //     align: "left",
                //     template: function (text, row, col) {
                //         return row.category
                //     },
                // },
            ],
        });
        return mygrid;
    },
    gridArticlesCategories_event(){

    },
    gridArticlesCategories_reload(categoryid){
        var that = this;
        AjaxDHX.get("/MineManager/GridArticlesTree/action",{categoryid: categoryid})
        .then(function(res){
            that.datagridArticlesCategories.parse(res.data);
        })
    },
    menuMyCategories_create() {
        var mymenu = new ContextMenu(null, {
            css: "dhx_widget--bg_gray",
        });
        return mymenu;
    },
    menuMyCategories_event() {
        var that = this;
        document.querySelector("[data-dhx-root-id=tree]").addEventListener("contextmenu", function(e) {
            e.preventDefault();
            that.menuMyCategories.showAt(e);
        });
        var myevents = this.menuMyCategories.events;
        myevents.on("click", function(id, e) {
            switch(id) {
                case 'createCategories':
                    AjaxDHX.post('/MineManager/MyCategoriesCreate/action', {
                        //parentId: that.gridMyCategories.selection.getId(),
                        name: "新建类别（双击修改）",
                        _token: that.getCSRF()
                    })
                    .then(function (res){
                        that.gridMyCategories_reload();
                    });
                    break;
                case "deleteCategories":
                    break;
            }
        })

    },
    menuMyCategories_reload() {
        var mydata = [
            {
                id: "createCategories",
                type: "menuItem",
                value: "创建类别",
                icon: "dxi dxi-plus",
            },
            {
                id: "deleteCategories",
                type: "menuItem",
                value: "删除类别",
                icon: "dxi dxi-delete"
            },
            {

            },
        ]
        this.menuMyCategories.data.parse(mydata);
    },
    getDateFromNow(dateUTC) {
        return dayjs(dateUTC).fromNow();
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMineCategories = LayoutMineCategories.init()

export{
    layoutMineCategories
}
