/* 查看 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import { ajax as AjaxDHX } from "dhx-suite-package";
import { rTime } from "../LookupManager/layoutLookup";

var LayoutMinetrees = ({
    layoutMinetrees: null,
    treegridMytrees: null,
    paginationMytrees: null,
    gridArticles: null,
    datagridArticles: new DataCollection(),
    init(){
        // layout
        this.layoutMinetrees = this.layoutMinetrees_create()
        this.treegridMytrees = this.treegridMytrees_create()
        this.treegridMytrees_reload()
        this.treegridMytrees_event()
        this.treegridMytrees.collapseAll();
        this.layoutMinetrees.getCell("treegridMytrees").attach(this.treegridMytrees)
        this.paginationMytrees = this.paginationMytrees_create()
        this.layoutMinetrees.getCell("paginationMytrees").attach(this.paginationMytrees)

        this.gridArticles = this.gridArticles_create()
        this.layoutMinetrees.getCell("gridArticles").attach(this.gridArticles)

        return this.layoutMinetrees;
    },
    reload(){
        this.treegridMytrees_reload()
    },
    layoutMinetrees_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "我的类别",
                    width: "40%",
                    resizable: true,
                    rows: [
                        {
                            id: "treegridMytrees"
                        },
                        {
                            id: "paginationMytrees"
                        }
                    ]
                },
                {
                    resizable: true,
                    header: "我的文章",
                    id: "gridArticles"
                }
            ]
        });
        return mylayout;
    },
    treegridMytrees_create(){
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
    treegridMytrees_reload(){
        const dataset = [];
        const obj = {
            id: "0",
            name: "未分类",
        };
        dataset.push(obj);
        // AjaxDHX.get("/mine/mycategories", {})
        // .then(function(res){

        // })
        this.treegridMytrees.data.parse(dataset);
    },
    treegridMytrees_event(){
        var that = this;
        var myevents = this.treegridMytrees.events;
        myevents.on("afterSelect", function(row, col, e){
            console.log(row.id)
            that.gridArticles_reload(row.id)
        })
    },
    paginationMytrees_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.treegridMytrees.data
        });
        mypagination.setPageSize(10)
        return mypagination;
    },
    gridArticles_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            width: "100%",
            keyNavigation: true,
            multiselection: true,
            dragMode: 'both',
            data: this.datagridArticles,
            columns: [
                {
                    width: 70,
                    id: "cntr",
                    header: [{ text: "序号", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 100,
                    id: "creator",
                    header: [{ text: "作者", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    width: 250,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    autoWidth: true,
                    id: "category",
                    header: [{ text: "类别", align: "center" }],
                    align: "center",
                },
            ],
        });
        return mygrid;
    },
    gridArticles_reload(categoryid){
        var that = this;
        AjaxDHX.get("/mine/datagridArticles",{categoryid: categoryid})
        .then(function(res){
            console.log(res)
            var dataset = [];
            for(let i = 0; i<res.data.length; ++i){
                let article = {
                    id: res.data[i].id,
                    creator: res.data[i].creator.realname,
                    title: res.data[i].title,
                    keyword: "",
                }
                dataset.push(article)
            }
            that.datagridArticles.parse(dataset);
        })
    }
})


export{
    LayoutMinetrees
}