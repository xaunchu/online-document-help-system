/* 查看 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import { ajax as AjaxDHX } from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

var LayoutMineCategories = ({
    // 0
    layoutMineCategories: null,
    // 1
    treegridMyCategories: null,
    paginationMyCategories: null,
    // 2
    gridArticlesCategories: null,
    datagridArticlesCategories: new DataCollection(),
    init(){
        // layout
        this.layoutMineCategories = this.layoutMineCategories_create()
        this.layoutMineCategories_event()
        this.layoutMineCategories_reload()
        return this.layoutMineCategories;

    },
    reload(){
        this.treegridMyCategories_reload()
    },
    layoutMineCategories_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    id: "treegridMyCategories",
                    header: "我的类别",
                    width: "40%",
                    resizable: true,
                },
                {
                    resizable: true,
                    header: "我的文章",
                    id: "gridArticlesCategories"
                }
            ]
        });
        return mylayout;
    },
    layoutMineCategories_event(){

    },
    layoutMineCategories_reload(){
        // CategoriesgirdMyCategories
        this.treegridMyCategories = this.treegridMyCategories_create()
        this.treegridMyCategories_reload()
        this.treegridMyCategories_event()
        this.layoutMineCategories.getCell("treegridMyCategories").attach(this.treegridMyCategories)
        // gridArticlesCategories
        this.gridArticlesCategories = this.gridArticlesCategories_create()
        this.gridArticlesCategories_event()
        this.layoutMineCategories.getCell("gridArticlesCategories").attach(this.gridArticlesCategories)
    },
    treegridMyCategories_create(){
        var mytreegrid = new TreeGridDHX(null, {
            width: "100%",
            selection: "row",
            dragMode: 'both',
            columns: [
                {
                    id: "name",
                    autoWidth:true,
                    header: [{ text: "类别" }],
                },
            ],
        });
        return mytreegrid;
    },
    treegridMyCategories_event(){
        var that = this;
        var myevents = this.treegridMyCategories.events;
        myevents.on("cellClick", function(row, col, e){
            that.gridArticlesCategories_reload(row.id)
        })
    },
    treegridMyCategories_reload(){
        const dataset = [];
        const obj = {
            id: "0",
            name: "我的文章",
        };
        dataset.push(obj);
        // AjaxDHX.get("/MineManager/mycategories", {})
        // .then(function(res){

        // })
        this.treegridMyCategories.data.parse(dataset);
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
