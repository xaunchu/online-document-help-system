/* 查看 */
import 'default-passive-events';
import { Layout as LayoutDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";

var LayoutMinetrees = ({
    layoutMinetrees: null,
    treegridMytrees: null,
    paginationMytrees: null,
    init(){
        // layout
        this.layoutMinetrees = this.layoutMinetrees_create()
        this.treegridMytrees = this.treegridMytrees_create()
        this.treegridMytrees_reload()
        this.treegridMytrees.collapseAll();
        this.layoutMinetrees.getCell("treegridMytrees").attach(this.treegridMytrees)
        this.paginationMytrees = this.paginationMytrees_create()
        this.layoutMinetrees.getCell("paginationMytrees").attach(this.paginationMytrees)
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
            name: "未分类",
        };
        dataset.push(obj);
        for (let i = 0; i < 20; i++) {
        const obj = {
            name: i + 1,
            items: [],
        };
        for (let j = 0; j < 3; j++) {
            obj.items.push({
            name: j + 1,
            });
        }
        dataset.push(obj);
        }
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
})


export{
    LayoutMinetrees
}