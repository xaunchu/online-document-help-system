/* 个人 */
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

var LayoutMinepersonal = ({
    layoutMinepersonal: null,
    toptoolbar: null,
    tabbar: null,
    ribbonMinepersonal: null,
    gridMytips: null,
    datagridMytips: new DataCollection(),
    init(){
        this.layoutMinepersonal = this.layoutMinepersonal_create()
        /// toptoolbar
        this.toptoolbar = this.toptoolbar_create()
        this.toptoolbar.data.load("/assets/mine/menubar.json")
        this.layoutMinepersonal.getCell("menuu").attach(this.toptoolbar)
        /// tabbarMinepersonal
        this.tabbarMinepersonal = this.tabbarMinepersonal_create()
        this.layoutMinepersonal.getCell("mydata").attach(this.tabbarMinepersonal)
        /// ribbonMinepersonal
        this.ribbonMinepersonal = this.ribbonMinepersonal_create()
        this.ribbonMinepersonal_event()
        this.layoutMinepersonal.getCell("ribbonbar").attach(this.ribbonMinepersonal)
        /// richtextMinepersonal
        // this.richtextMinepersonal = this.richtextMinepersonal_create()
        // //this.richtextMinepersonal_event()
        // this.layoutMinepersonal.getCell("addcontext").attach(this.richtextMinepersonal)
        /// gridMytips
        this.gridMytips = this.gridMytips_create()
        this.gridMytips_reload()
        this.layoutMinepersonal.getCell("gridMytips").attach(this.gridMytips)
        return this.layoutMinepersonal
    },
    layoutMinepersonal_create(){
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows:[
                {
                    id: "menuu",
                    type: "none",
                    hearder:"个人空间菜单",
                    width: "100%",
                    height:"content",
                },
                {
                    cols: [
                        {
                            id: "mydata",
                            type: "none",
                            header: "数据统计",
                            height:"content",
                            width: "51.7%",
                            collapsable: true,
                            resizable: true,
                        },
                        { 
                            id: "quickadd",
                            header: "快速添加",
                            // type: "none", 
                            collapsable: false ,
                            rows:[
                                {
                                    id: "ribbonbar", 
                                    height:"content",
                                    width: "content",
                                },
                                {
                                    id: "addcontext", 
                                    height: "content",
                                    width: "100%",       
                                    // html: "<textarea id='tiptext' rows='1' cols='60' style='font-size: 15px; line-height: 1.6;'>记录此刻的想法……</textarea>"            
                                    html: "<textarea id='tiptext' rows='5' cols='60' style='font-size: 15px; line-height: 1.6;'>&nbsp&nbsp记录此刻的想法……</textarea>"          
                                },
                                // {
                                //     id: "addcontext", 
                                //     height: "100px",
                                //     width: "100%",           
                                //     html: '<div style="height: 500px" id="richtext"></div>'          
                                // },
                                {
                                    id: "gridMytips", 
                                    height: "100%",
                                    width: "100%"           
                                }
                            ]
                        }
                    ]
                }
            ]
        })
        return mylayout;
    },
    toptoolbar_create(){
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.data,
        });
        return mytoolbar;
    },
    tabbarMinepersonal_create(){
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            css: "dhx_widget--bordered dhx_widget--bg_white",
            views: [
                {
                    id: "datachart",
                    tab: "统计图",
                    html: "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/echarts/personaldata.html'></iframe></div> "  
                },
                {
                    id: "thumb",
                    tab: "获赞",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：9999</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "comment",
                    tab: "评论",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：9999</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "collect",
                    tab: "收藏",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：9999</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "use",
                    tab: "引用",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：9999</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的类别树：《XXXX》</p></div>",
                },
            ],
        });
        return mytabbar;
    },
    ribbonMinepersonal_create(){
        var myribbon = new RibbonDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            data: [
                {
                    "type": "block",
                    "id": "fileBlock",
                    "items": [
                        {
                            "type": "block",
                            "direction": "row",
                            "items": [
                                // {
                                //   "value": "新建",
                                //   "id": "file",
                                //   "icon": "mdi mdi-file-outline",
                                //   "size": "small",
                                //   "ribbonHeight": "auto"
                                // },
                                // {
                                //   "id": "folder",
                                //   "value": "浏览",
                                //   "icon": "mdi mdi-folder-outline",
                                //   //"label": "Files"
                                // },
                                // {
                                //   "id": "cloud",
                                //   "value": "云端",
                                //   "icon": "mdi mdi-weather-cloudy"
                                // },
                                {
                                "id": "save",
                                "value": "保存",
                                "icon": "mdi mdi-content-save"
                                }
                            ]
                        }
                    ]
                }
            ]
        });
        return myribbon;
    },
    ribbonMinepersonal_event(){
        var that = this;
        var myevents = this.ribbonMinepersonal.events;
        myevents.on("click", function (id, e) {
            switch(id){
                case "save":
                //alert("是否要保存便签内容？"); 
                var temptxt = document.getElementById('tiptext').value;
                alert(temptxt);
                //var rt = that.gridMytips.getRowsNum()+1;           
                AjaxDHX.get("/mine/ribbonMytips",
                    {
                        //number:15,
                        number:that.gridMytips.data.getLength() + 1,
                        sentence:temptxt,
                    },
                );
                that.gridMytips_reload();
                //console.log(that.gridMytips.data);
                //console.log(that.gridMytips.data.getLength())
                //console.log(1);
                break;         
            }
        });
    },
    gridMytips_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMytips,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "TipId",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                    return that.datagridMytips.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "TipContent",
                    header: [{ text: "便签内容", align: "center" }],
                    align: "center",
                },
            ]
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMytips_reload() {
        var that = this;
        AjaxDHX.get("/mine/datagridMytips", {})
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
                MessageDHX({
                    text: res.msg,
                    expire: 1000,
                });
                that.datagridMytips.parse(res.data);
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
})

var layoutMinepersonal = LayoutMinepersonal.init()

export{
    layoutMinepersonal
}