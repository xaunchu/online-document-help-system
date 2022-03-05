/* 查看 */
import { ajax, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Tree as TreeDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Window as WindowDHX } from "dhx-suite-package";
import { Combobox as ComboboxDHX } from "dhx-suite-package";
import { Menu as MenuDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
} from "dhx-suite-package";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = true;
// scrollViewConfig.autoHide = false;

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
    layoutMinetrees_create(){
        var mylayout = new LayoutDHX(null, {
            width: "100%",
            cols: [
                {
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
                    id: "gridArticles"
                }
            ]
        });
        return mylayout;
    },
    treegridMytrees_create(){
        var mytreegrid = new TreeGridDHX(null, {
            columns: [
                { 
                    id: "a", 
                    width: 500, 
                    header: [{ text: "#" }],
                },
                { 
                    id: "value", 
                    autoWidth: true, 
                    header: [{ text: "Title" }],
                },
            ],
        });
        return mytreegrid;
    },
    treegridMytrees_reload(){
        const dataset = [];
        for (let i = 0; i < 50; i++) {
        const obj = {
            a: i + 1,
            value: "Folder " + (i + 1),
            items: [],
        };
        for (let j = 0; j < 4; j++) {
            obj.items.push({
            a: j + 1,
            value: "Item " + (j + 1),
            });
        }
        dataset.push(obj);
        }
        this.treegridMytrees.data.parse(dataset);
    },
    paginationMytrees_create(){
        var mypagination = new PaginationDHX(null, {
        css: "dhx_widget--bordered dhx_widget--no-border_top",
        data: this.treegridMytrees.data
        });
        return mypagination;
    },
})


var layoutMinetrees = LayoutMinetrees.init()

export{
    layoutMinetrees
}