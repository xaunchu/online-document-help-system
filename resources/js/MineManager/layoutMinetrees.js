/* 查看 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import { ajax as AjaxDHX } from "dhx-suite-package";
import { relativeTime, rTime } from "../kinghelpers";

var LayoutMineTrees = ({
    // 0
    layoutMineTrees: null,
    // 1
    treegridMytrees: null,
    paginationMytrees: null,
    // 2
    gridArticles: null,
    datagridArticles: new DataCollection(),
    init(){
        // layout
        this.layoutMineTrees = this.layoutMinetrees_create()
        this.layoutMinetrees_event()
        this.layoutMinetrees_reload()
        return this.layoutMineTrees;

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
    layoutMinetrees_event(){

    },
    layoutMinetrees_reload(){
        // treegirdMytrees
        this.treegridMytrees = this.treegridMytrees_create()
        this.treegridMytrees_reload()
        this.treegridMytrees_event()
        this.treegridMytrees.collapseAll();
        this.layoutMineTrees.getCell("treegridMytrees").attach(this.treegridMytrees)
        this.paginationMytrees = this.paginationMytrees_create()
        this.paginationMytrees_event()
        this.paginationMytrees_reload()
        this.layoutMineTrees.getCell("paginationMytrees").attach(this.paginationMytrees)
        // gridArticles
        this.gridArticles = this.gridArticles_create()
        this.gridArticles_event()
        this.gridArticles_reload()
        this.layoutMineTrees.getCell("gridArticles").attach(this.gridArticles)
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
    treegridMytrees_event(){
        var that = this;
        var myevents = this.treegridMytrees.events;
        myevents.on("afterSelect", function(row, col, e){
            that.gridArticles_reload(row.id)
        })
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
    paginationMytrees_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.treegridMytrees.data
        });
        mypagination.setPageSize(10)
        return mypagination;
    },
    paginationMytrees_event(){

    },
    paginationMytrees_reload(){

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
    gridArticles_event(){

    },
    gridArticles_reload(categoryid){
        var that = this;
        AjaxDHX.get("/mine/datagridArticles",{categoryid: categoryid})
        .then(function(res){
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

var layoutMineTrees = LayoutMineTrees.init()

export{
    layoutMineTrees
}
