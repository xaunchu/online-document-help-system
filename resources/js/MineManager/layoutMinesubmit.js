/* 我的文集 */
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


var LayoutMinesubmit = ({
    layoutMinesubmit: null,
    submitForm: null,

    
    init(){
        this.layoutMinesubmit = this.layoutMinesubmit_create()
        this.submitForm = this.submitForm_create()
        // this.listQuestions_events()
        this.layoutMinesubmit.getCell("name").attach(this.submitForm);
        // this.layoutMinesubmit.getCell("sub").attachHTML(editor);
        // that.submitWindow.attach(that.layoutMinesubmit);
        return this.layoutMinesubmit;
    },
    layoutMinesubmit_create() {
        var mylayout = new LayoutDHX(null, {
            type: "none",
            cols: [
                {
                    id: "submit_form",
                    width: "275",
                    header: "文档信息",
                    collapsable: true,
                    resizable: true,
                    rows: [
                        { id: "category", height: "content" },
                        { id: "name" },
                    ],
                },
                {
                    id: "submit_form_content",
                    header: "文档内容在线查看/编辑",
                    html: "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/editor.html'></iframe></div> ",
                    resizable: true
                },
            ],
        });
        return mylayout;
    },
    submitForm_create() {
        var myform = new FormDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            width: "100%",
            template: function getDate() {
                const formatValue = formatSelect.value;
                calendar.config.dateFormat = formatValue;
                resultArea.value = calendar.getValue();
            },
            rows: [
                {
                    type: "input",
                    label: "作者姓名",
                    icon: "dxi-magnify",
                    placeholder: "John Doe",
                    required: true,
                    name: "name",
                },
                {
                    type: "select",
                    name: "category",
                    icon: "dxi-magnify",
                    label: "分类",
                    required: true,
                    options: [
                        {value: "null", content: "一般问题"},
                        {value: "null", content: "Composer"},
                        {value: "null", content: "XAMPP"},
                        {value: "null", content: "Laravel"},
                        {value: "null", content: "NodeJs"},
                        {value: "null", content: "Vue框架"},
                        {value: "null", content: "ElementUI"},
                        {value: "null", content: "DHTMLX"},
                        {value: "null", content: "Git"},
                    ]
                },
                // {
                //     type: "datepicker",
                //     label: "日期",
                //     required: true,
                //     name: "date",
                // },
                {
                    type: "simpleVault",
                    required: true,
                    label: "上传文件",
                    name: "simplevault",
                },
                {
                    align: "center",
                    cols: [
                        {
                            type: "button",
                            text: "提交",
                            size: "medium",
                            view: "flat",
                            submit: true,
                            color: "primary",
                        }
                    ]
                },
            ],
        });
        return myform;
    },
    submitForm_events() {
        var myevents = this.submitForm.events;
        myevents.on("change", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "change", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("click", id => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "buttonClick", value: id }].concat(this.events);
        });
        myevents.events.on("beforeHide", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeHide", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("afterHide", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterHide", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("beforeShow", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeShow", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("afterShow", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterShow", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("beforeValidate", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeValidate", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("afterValidate", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterValidate", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("beforeChangeProperties", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeChangeProperties", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("afterChangeProperties", (name, value) => {
        const info = { name, value };
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterChangeProperties", value: JSON.stringify(info) }].concat(this.events);
        });
        myevents.events.on("afterSend", () => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "afterSend", value: "" }].concat(this.events);
        });
        myevents.events.on("beforeSend", () => {
        const keyId = Math.random();
        this.events = [{ keyId, name: "beforeSend", value: "" }].concat(this.events);
        });
        myevents.events.on("blur", (name, value) => {
        const info = JSON.stringify({ value, name });
        const keyId = Math.random();
        this.events = [{ keyId, name: "blur", value: info }].concat(this.events);
        });
        myevents.events.on("focus", (name, value) => {
        const info = JSON.stringify({ value, name });
        const keyId = Math.random();
        this.events = [{ keyId, name: "focus", value: info }].concat(this.events);
        });
        myevents.events.on("keydown", (event, id) => {
        const value = JSON.stringify({event, id});
        const keyId = Math.random();
        this.events = [{ keyId, name: "keydown", value }].concat(this.events);
        });
    },
})

var layoutMinesubmit = LayoutMinesubmit.init()

export{
    layoutMinesubmit
}
    