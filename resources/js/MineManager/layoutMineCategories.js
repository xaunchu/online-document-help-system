/* 查看 */
import 'default-passive-events';
import { DataCollection, 
         Layout as LayoutDHX,
         Menu as MenuDHX,
         ContextMenu,
} from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import { ajax as AjaxDHX } from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import { TreeCollection } from 'dhx-suite-package';
import { Tree as TreeDHX } from 'dhx-suite-package';
import { Helpers } from "../kinghelpers";

dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

var LayoutMineCategories = ({
    // 0
    layoutMineCategories: null,
    // 1
    dataMyCategories: new TreeCollection(),
    treeMyCategories: null,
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
    // reload(){
    //     this.gridMyCategories_reload()
    // },
    layoutMineCategories_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    id: "treeMyCategories",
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
        this.treeMyCategories = this.treeMyCategories_create()
        this.treeMyCategories_event()
        this.treeMyCategories_reload()
        
        this.layoutMineCategories.getCell("treeMyCategories").attach(this.treeMyCategories)
        // gridArticlesCategories
        this.gridArticlesCategories = this.gridArticlesCategories_create()
        this.gridArticlesCategories_event()
        this.layoutMineCategories.getCell("gridArticlesCategories").attach(this.gridArticlesCategories)

        this.menuMyCategories = this.menuMyCategories_create();
        this.menuMyCategories_event();
        this.menuMyCategories_reload();
    },
    treeMyCategories_create(){
        var that = this;
        var mytree = new TreeDHX("tree", {
            width: "100%",
            selection: "row",
            dragMode: 'both',
            dropBehaviour: "complex",
            data: this.dataMyCategories,
            editable: true,
            template: function(item, isFolder) {
                var template = `
                    <div class="dhx_tree_template">
                        <span class="dhx_tree_template__value">${item.name}</span>
                        <div class="dhx_tree_template__rows">
                            <button class="dhx_tree_template__button remove">
                                <i class="far fa-trash-alt dhx_tree_template__icon dhx_tree_template__icon--danger"></i>
                            </button>
                        </div>
                    </div>
                `;
                return isFolder ? item.name : template;
            },
            
        });
        return mytree;
    },
    treeMyCategories_event(){
        var that = this;
        var myevents = that.treeMyCategories.events;
        myevents.on("cellClick", function(row, col, e){
            that.gridArticlesCategories_reload(row.id)
        })
        myevents.on("afterEditEnd", function(value, id) {
            that.CategoryRename(value, id);
        })
        myevents.on("afterDrag", function(data, events) {
            //that.CategoryDrag(data, events);
        })
        myevents.on("cancelDrop", function(data, events) {
            that.CategoryDrag(data, events);
        })
        myevents.on("itemRightClick", function(id, e) {

        })
    },
    treeMyCategories_reload(){
        var that = this;
        AjaxDHX.get("/MineManager/MyCategories/action")
        .then(function(res){
            that.dataMyCategories.add(res.data);
        })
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
                        //parentId: that.getSelectedIds(that.treeMyCategories),
                        parentId: Helpers.getSelectedId_tree(that.treeMyCategories),
                        name: "新建类别（双击修改）",
                        _token: that.getCSRF()
                    })
                    .then(function (res){
                        that.dataMyCategories.add(res.data.category);
                    });
                    break;
                case "deleteCategories":
                    AjaxDHX.delete('/MineManager/MyCategoriesDelete/action', {
                        //categoryids: that.getSelectedIds(that.treeMyCategories),
                        categoryids: Helpers.getSelectedId_tree(that.treeMyCategories),
                        _token: that.getCSRF()
                    })
                    break;
            }
        })

    },
    menuMyCategories_reload() {
        var that = this;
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
        ]
        that.menuMyCategories.data.parse(mydata);
    },
    CategoryDelete(id) {
        var that = this;
        AjaxDHX.delete('/MineManager/MyCategoriesDelte/action', {
            categoryid: id,
            _token: that.getCSRF()
        }).then(function(res) {
            switch(res.type){
                case "success":
                    break;
                case "warning":
                    break;
            }
        })
    },
    CategoryRename(value, id) {
        var that = this;
        AjaxDHX.post('/MineManager/MyCategoriesModify/action', {
            categoryid: id,
            nameChange: value,
            _token: that.getCSRF()
        }).then(function (res) {
            switch(res.type) {
                case 'success':
                    console.log("success");
                    break;
                case 'warning':
                    break;
            }
        })
    },
    CategoryDrag(data, events) {
        var that = this;
        AjaxDHX.post('/MineManager/MyCategoriesModify/action', {
            dragData: data,
            _token: that.getCSRF(),
        }).then(function (res) {
            switch(res.type) {
                case 'success':
                    break;
                case 'warning':
                    break;
            }
        })
    },
    getDateFromNow(dateUTC) {
        return dayjs(dateUTC).fromNow();
    },
    getSelectedIds(object) {
        var ids = [];
        console.log(object.selection)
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

var layoutMineCategories = LayoutMineCategories.init()

export{
    layoutMineCategories
}
