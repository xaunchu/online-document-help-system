/**
 * 该文件由Xauth项目维护
 * 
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
    getSelectedId_tree(mytree) {
        return mytree.selection ? mytree.selection.getId() : null;
    },
    getSelectedItem_tree(mytree) {
        return mytree.selection ? mytree.selection.getItem() : null;
    },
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
    selectDefaultRows_grid(mygrid, datagrid) {
        var rowids = [];
        var selectedIds = this.getSelectedIds_grid(mygrid);
        for (var i = 0; i < selectedIds.length; i++) {
            if (datagrid.exists(selectedIds[i])) {
                rowids.push(selectedIds[i]);
            }
        }
        if (rowids.length == 0 && datagrid.getLength() > 0) {
            // 默认选中的为空，则选中第1条
            rowids.push(datagrid.getId(0));
        }

        if (rowids.length > 0) {
            this.selectRows_grid(mygrid, rowids);
        }
    },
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
});

export {
    Helpers
};