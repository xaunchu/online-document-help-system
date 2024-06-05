/**
 * 该文件由Xauth项目维护
 * 
 * @version 20240604
 * 1.新增了GStack类
 * @version 20240223
 * 修正了getSelectedIds_list的在未选中任何行时，取得的结果非空匠Bug。
 * @version 20231210
 * 1.为urlDevice(device)函数增加删除device参数的功能
 * 当device名称不是预设的名称时，将删除该参数
 * @version 20231209
 * 1.增加了判断当前设备类型
 * isDevicePhone(device):bool
 * isDevicePC(device):bool
 * isDeviceTablet(device):bool
 * 2.增加了获取特定设备下的访问URL的函数
 * urlDevice(device)
 * @version 20231202
 * 1.增加了getSelectedIds_treegrid()
 * 2.增加了selectRows_treegrid()
 * 3.增加了selectDefaultRows_treegrid()
 * 
 * 1.selectDefaultRows_grid(mygrid,datagrid)变更为selectDefaultRows_grid(mygrid,datagrid=null)
 *   今后废弃第2个参数。
 * @version 20231111
 * 1.增加了selectDefaultItems_list()
 * 2.废弃selectDefaultRows_list()
 * 3.增加了getSelectedIds_dataview()
 * 4.增加了selectItems_dataview()
 * 5.增加了selectDefaultItems_dataview()
 * @version 20230925
 * 实现了默认选中树节点时，默认将所涉及的折叠节点展开。
 * @version 20230912
 * 实现了 selectDefaultNode_tree()
 * @version 20230901
 * 1.新增getSelectedIds_list()
 * 2.新增selectDefaultRows_list()
 * 3.新增selectRows_list()
 * @version 20220822
 */
import {
    ajax as AjaxDHX,
    alert as AlertDHX,
    awaitRedraw as AwaitRedrawDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    Combobox as ComboboxDHX,
    DataCollection,
    Form as FormDHX,
    Grid as GridDHX,
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    TreeCollection,
    TreeGrid as TreegridDHX,
    TreeGridCollection,
    Tree as TreeDHX,
    Window as WindowDHX,
} from "dhx-suite-package";

var Helpers = ({
    // tree
    selectNode_tree(mytree, nodeid) {
        mytree.selection.remove();
        mytree.selection.add(nodeid);
    },
    selectDefaultNode_tree(mytree) {
        if (mytree.data.getLength() == 0) return;
        var nodeId = mytree.data.getId(0);
        while (mytree.data.haveItems(nodeId)) {
            mytree.expand(nodeId);
            nodeId = mytree.data.getId(0, nodeId);
        }
        this.selectNode_tree(mytree, nodeId);
    },
    getSelectedId_tree(mytree) {
        return mytree.selection ? mytree.selection.getId() : null;
    },
    getSelectedItem_tree(mytree) {
        return mytree.selection ? mytree.selection.getItem() : null;
    },
    // treegrid
    getSelectedIds_treegrid(mytreegrid) {
        return this.getSelectedIds_grid(mytreegrid);
    },
    selectRows_treegrid(mytreegrid, rowids) {
        this.selectRows_grid(mytreegrid, rowids);
    },
    selectDefaultRows_treegrid(mytreegrid) {
        this.selectDefaultRows_grid(mytreegrid, mytreegrid.data);
    },
    // grid
    getSelectedIds_grid(mygrid) {
        var ids = [];
        var cells = mygrid.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    getSelectedCellIds_grid(mygrid) {
        var cellIds = [];
        let cells = mygrid.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            var cellId = {
                rid: cells[i].row.id,
                cid: cells[i].column.id,
            };
            cellIds.push(cellId);
        }
        return cellIds;
    },
    selectRows_grid(mygrid, rowids) {
        mygrid.selection.removeCell();
        for (var i = 0; i < rowids.length; i++) {
            mygrid.selection.setCell(rowids[i], null, true);
        }
    },
    selectDefaultRows_grid(mygrid, datagrid = null) {
        var rowids = [];
        var selectedIds = this.getSelectedIds_grid(mygrid);
        for (var i = 0; i < selectedIds.length; i++) {
            if (mygrid.data.exists(selectedIds[i])) {
                rowids.push(selectedIds[i]);
            }
        }
        if (rowids.length == 0 && mygrid.data.getLength() > 0) {
            // 默认选中的为空，则选中第1条
            rowids.push(mygrid.data.getId(0));
        }

        if (rowids.length > 0) {
            this.selectRows_grid(mygrid, rowids);
        }
    },
    // list
    getSelectedIds_list(mylist) {
        if (mylist.multiselection) {
            return mylist.selection.getId();
        } else {
            return mylist.selection.getId() == undefined ? [] : [mylist.selection.getId()];
        }
    },
    selectItems_list(mylist, ids) {
        mylist.selection.remove();
        for (var i = 0; i < ids.length; i++) {
            mylist.selection.add(ids[i]);
        }
    },
    selectDefaultItems_list(mylist) {
        var itemids = [];
        var selectedIds = this.getSelectedIds_list(mylist);
        selectedIds.forEach(id => {
            if (mylist.data.exists(id)) itemids.push(id);
        });
        if (itemids.length == 0 && mylist.data.getLength() > 0) {
            // 默认选中的为空，则选中第1条
            itemids.push(mylist.data.getId(0));
        }

        if (itemids.length > 0) {
            this.selectItems_list(mylist, itemids);
        }
    },
    /**
     * @deprecated
     * 请使用selectDefaultItems_list
     */
    selectDefaultRows_list(mylist) {
        var itemids = [];
        var selectedIds = this.getSelectedIds_list(mylist);
        selectedIds.forEach(id => {
            if (mylist.data.exists(id)) itemids.push(id);
        });
        if (itemids.length == 0 && mylist.data.getLength() > 0) {
            // 默认选中的为空，则选中第1条
            itemids.push(mylist.data.getId(0));
        }

        if (itemids.length > 0) {
            this.selectItems_list(mylist, itemids);
        }
    },
    // dataview
    getSelectedIds_dataview(mydataview) {
        if (mydataview.config.multiselection) {
            return mydataview.selection.getId();
        } else {
            return [mydataview.selection.getId()];
        }
    },
    selectItems_dataview(mydataview, ids) {
        mydataview.selection.remove();
        for (var i = 0; i < ids.length; i++) {
            mydataview.selection.add(ids[i]);
        }
    },
    selectDefaultItems_dataview(mydataview) {
        var itemids = [];
        var selectedIds = this.getSelectedIds_dataview(mydataview);
        selectedIds.forEach(id => {
            if (mydataview.data.exists(id)) itemids.push(id);
        });
        if (itemids.length == 0 && mydataview.data.getLength() > 0) {
            // 默认选中的为空，则选中第1条
            itemids.push(mydataview.data.getId(0));
        }

        if (itemids.length > 0) {
            this.selectItems_dataview(mydataview, itemids);
        }
    },
    // toolbar
    getInputValue_toolbar(mytoolbar, itemid, maxlength) {
        var keywords;
        keywords = mytoolbar.getState(itemid);
        if (keywords) {
            if (keywords.length > maxlength) {
                keywords = keywords.substr(0, maxlength);
                MessageDHX({
                    text: "搜索关键字最大" + maxlength + "个字符，超过部分被忽略！",
                    expire: 1000,
                });
            }
        } else {
            keywords = "";
        }
        return keywords;
    },
    // Dialog
    messageX(text, header, expire) {
        var config = { text: text };
        config.expire = arguments[2] ? arguments[2] : 1000;
        if (arguments[1]) {
            config.header = header;
        }
        MessageDHX(config);
    },
    alertX(text, header, buttons) {
        var config = {
            text: text,
        };
        config.buttons = arguments[2] ? arguments[2] : ["关闭"];
        if (arguments[1]) {
            config.header = header;
        }
        AlertDHX(config);
    },
    alertValidateErrors(errs) {
        var field;
        for (field in errs) {
            this.alertX(errs[field].join(""), field);
        }
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },

    // 对访问设备的判断，检测是否是手机端、PC端或平板端
    isDevicePhone(device) {
        return device == "phone";
    },
    isDevicePC(device) {
        return device == "pc";
    },
    isDeviceTablet(device) {
        return device == "tablet";
    },
    urlDevice(device) {
        var url = new URL(window.location);
        switch (device) {
            case "phone":
            case "tablet":
            case "pc":
                url.searchParams.set("device", device);
                break;
            default:
                url.searchParams.delete("device");
        }
        return url.href;
    },

});
class GStack {
    constructor(themodule, container) {
        this.themodule = themodule;
        this.container = container;
        this.stacks = [];
    }
    /**
     * 挂载并压栈控件
     * 
     * @param object payload 要加载的控件对象
     * @param String payloadname 要加载的控件名
     */
    load(payload, payloadname) {
        try {
            this.container.detach();
            this.container.attach(payload);
            this.stacks.push({
                payload: payload,
                payloadname: payloadname,
            });
        } catch (err) {
            throw Error(`初始化时错误！（${err}）`);
        }
    }
    back() {
        // 当堆栈中只剩1个页面时，不再返回
        if (this.stacks.length == 0) return;
        // 销毁当前栈顶页面，也即当前显示的页面
        var payloads = this.stacks.pop(); // 
        this.container.detach();
        this.themodule[payloads.payloadname + "_destroy"]();
        // 加载前一个页面
        this.container.attach(this.stacks.at(this.stacks.length - 1).payload);
    }
}
export {
    Helpers, GStack
};