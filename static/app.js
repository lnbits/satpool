const adminView = (()=>{
const { createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, createBlock: _createBlock, createCommentVNode: _createCommentVNode, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md" }
const _hoisted_2 = { class: "col-12 col-md-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { class: "col-12 col-md-5 q-gutter-y-md" }
const _hoisted_6 = ["textContent"]
const _hoisted_7 = {
  key: 0,
  class: "q-mt-md"
}
const _hoisted_8 = { key: 0 }
const _hoisted_9 = { class: "q-gutter-md" }
const _hoisted_10 = { class: "row" }
const _hoisted_11 = { class: "col" }
const _hoisted_12 = { class: "row items-center justify-end" }
const _hoisted_13 = { class: "row items-center justify-end" }
const _hoisted_14 = { class: "col" }
const _hoisted_15 = { class: "row" }
const _hoisted_16 = { class: "col" }
const _hoisted_17 = { class: "col" }

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_date = _resolveComponent("q-date")
  const _component_q_popup_proxy = _resolveComponent("q-popup-proxy")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_time = _resolveComponent("q-time")
  const _component_q_select = _resolveComponent("q-select")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_btn, {
        class: "q-ma-md",
        onClick: $event => (_ctx.formDialogSatspot.show = true),
        color: "primary"
      }, {
        default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
          _createTextVNode("Create satspot game", -1 /* CACHED */)
        ]))]),
        _: 1 /* STABLE */
      }, 8 /* PROPS */, ["onClick"]),
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _cache[2] || (_cache[2] = _createElementVNode("div", { class: "col" }, [
                  _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "Satspots")
                ], -1 /* CACHED */)),
                _createElementVNode("div", _hoisted_4, [
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    onClick: _ctx.exportCSV
                  }, {
                    default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                      _createTextVNode("Export to CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                flat: "",
                rows: _ctx.satspots,
                "row-key": "id",
                columns: _ctx.satspotsTable.columns,
                pagination: _ctx.satspotsTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.satspotsTable.pagination) = $event)
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.label)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_th, { "auto-width": "" })
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            unelevated: "",
                            dense: "",
                            size: "sm",
                            icon: "launch",
                            color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                            onClick: $event => (_ctx.open('/ext/satpool/' + props.row.id))
                          }, null, 8 /* PROPS */, ["color", "onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.value)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            onClick: $event => (_ctx.deleteSatspot(props.row.id)),
                            icon: "cancel",
                            color: "pink"
                          }, null, 8 /* PROPS */, ["onClick"]),
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            onClick: $event => (_ctx.openPlayers(props.row)),
                            icon: "groups",
                            color: "secondary"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                  _createTextVNode("View players", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */)
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", _hoisted_5, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "LNbits Satspot extension", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_separator),
              _createVNode(_component_q_list, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_expansion_item, {
                    group: "extras",
                    icon: "swap_vertical_circle",
                    label: "API info",
                    "content-inset-level": 0.5
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_btn, {
                        flat: "",
                        label: "Swagger API",
                        onClick: $event => (_ctx.open('/docs#/Sat%20Pool'))
                      }, null, 8 /* PROPS */, ["onClick"])
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.players.show,
      "onUpdate:modelValue": $event => ((_ctx.players.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("div", {
              textContent: _toDisplayString(_ctx.players.data)
            }, null, 8 /* PROPS */, _hoisted_6),
            (_ctx.players.draw)
              ? (_openBlock(), _createElementBlock("div", _hoisted_7, [
                  _createElementVNode("p", null, "Winner: " + _toDisplayString(_ctx.players.draw.winner), 1 /* TEXT */),
                  _createElementVNode("p", null, "Prize: " + _toDisplayString(_ctx.players.draw.prize) + " sats", 1 /* TEXT */),
                  _createElementVNode("p", null, "Prize payment: " + _toDisplayString(_ctx.stage(_ctx.players.draw.payout)), 1 /* TEXT */),
                  (_ctx.players.draw.tribute)
                    ? (_openBlock(), _createElementBlock("p", _hoisted_8, " LNbits support: " + _toDisplayString(_ctx.players.draw.tribute) + " sats, " + _toDisplayString(_ctx.stage(_ctx.players.draw.support)), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true),
                  (_ctx.players.draw.payout.submitted || _ctx.players.draw.support.submitted)
                    ? (_openBlock(), _createBlock(_component_q_btn, {
                        key: 1,
                        onClick: _ctx.reconcile,
                        label: "Check payment"
                      }, null, 8 /* PROPS */, ["onClick"]))
                    : _createCommentVNode("v-if", true)
                ]))
              : _createCommentVNode("v-if", true),
            (_ctx.players.wallet)
              ? (_openBlock(), _createBlock(_component_q_btn, {
                  key: 1,
                  label: "Payment permissions",
                  onClick: $event => (_ctx.grant(_ctx.players.wallet,true))
                }, null, 8 /* PROPS */, ["onClick"]))
              : _createCommentVNode("v-if", true),
            _withDirectives(_createVNode(_component_q_btn, {
              flat: "",
              label: "Close"
            }, null, 512 /* NEED_PATCH */), [
              [_directive_close_popup]
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.formDialogSatspot.show,
      "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.show) = $event),
      position: "top",
      onHide: _ctx.closeFormDialog
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("div", _hoisted_9, [
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialogSatspot.data.name,
                "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.name) = $event),
                modelModifiers: { trim: true },
                type: "text",
                label: "Title *"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
              _createElementVNode("div", _hoisted_10, [
                _createElementVNode("div", _hoisted_11, [
                  _createVNode(_component_q_input, {
                    dense: "",
                    filled: "",
                    modelValue: _ctx.formDialogSatspot.data.closing_date,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.closing_date) = $event)
                  }, {
                    prepend: _withCtx(() => [
                      _createVNode(_component_q_icon, {
                        name: "event",
                        class: "cursor-pointer"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_popup_proxy, {
                            cover: "",
                            "transition-show": "scale",
                            "transition-hide": "scale"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_date, {
                                modelValue: _ctx.formDialogSatspot.data.closing_date,
                                "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.closing_date) = $event),
                                mask: "YYYY-MM-DD HH:mm"
                              }, {
                                default: _withCtx(() => [
                                  _createElementVNode("div", _hoisted_12, [
                                    _withDirectives(_createVNode(_component_q_btn, {
                                      label: "Close",
                                      color: "primary",
                                      flat: ""
                                    }, null, 512 /* NEED_PATCH */), [
                                      [_directive_close_popup]
                                    ])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    append: _withCtx(() => [
                      _createVNode(_component_q_icon, {
                        name: "access_time",
                        class: "cursor-pointer"
                      }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_popup_proxy, {
                            cover: "",
                            "transition-show": "scale",
                            "transition-hide": "scale"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_time, {
                                modelValue: _ctx.formDialogSatspot.data.closing_date,
                                "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.closing_date) = $event),
                                mask: "YYYY-MM-DD HH:mm",
                                format24h: ""
                              }, {
                                default: _withCtx(() => [
                                  _createElementVNode("div", _hoisted_13, [
                                    _withDirectives(_createVNode(_component_q_btn, {
                                      label: "Close",
                                      color: "primary",
                                      flat: ""
                                    }, null, 512 /* NEED_PATCH */), [
                                      [_directive_close_popup]
                                    ])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_14, [
                  _createVNode(_component_q_select, {
                    filled: "",
                    dense: "",
                    "emit-value": "",
                    class: "overflow-hidden q-pl-xs",
                    "map-options": "",
                    modelValue: _ctx.formDialogSatspot.data.wallet,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.wallet) = $event),
                    options: _ctx.wallets,
                    label: "Wallet *"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"])
                ])
              ]),
              _createElementVNode("div", _hoisted_15, [
                _createElementVNode("div", _hoisted_16, [
                  _createVNode(_component_q_input, {
                    filled: "",
                    dense: "",
                    modelValue: _ctx.formDialogSatspot.data.buy_in,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.buy_in) = $event),
                    modelModifiers: { number: true },
                    type: "number",
                    label: "Buy in"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ]),
                _createElementVNode("div", _hoisted_17, [
                  _createVNode(_component_q_input, {
                    class: "q-pl-xs",
                    filled: "",
                    dense: "",
                    modelValue: _ctx.formDialogSatspot.data.haircut,
                    "onUpdate:modelValue": $event => ((_ctx.formDialogSatspot.data.haircut) = $event),
                    modelModifiers: { number: true },
                    type: "number",
                    max: "50",
                    label: "Haircut % (max 50)"
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                ])
              ]),
              _createElementVNode("div", null, [
                _createVNode(_component_q_btn, {
                  unelevated: "",
                  color: "primary",
                  disable: _ctx.formDialogSatspot.data.name == null || _ctx.formDialogSatspot.data.closing_date == null || _ctx.formDialogSatspot.data.wallet == null || _ctx.formDialogSatspot.data.buy_in == null || _ctx.formDialogSatspot.data.haircut > 50,
                  type: "button",
                  onClick: _ctx.createGame,
                  loading: _ctx.saving
                }, {
                  default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                    _createTextVNode("Create satspot", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["disable", "onClick", "loading"]),
                _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                  flat: "",
                  color: "grey",
                  class: "q-ml-auto"
                }, {
                  default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                    _createTextVNode("Cancel", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })), [
                  [_directive_close_popup]
                ])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"])
  ]))
}
})()
const publicView = (()=>{
const { toDisplayString: _toDisplayString, createElementVNode: _createElementVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createTextVNode: _createTextVNode, withModifiers: _withModifiers, withKeys: _withKeys, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, normalizeStyle: _normalizeStyle, resolveDirective: _resolveDirective, withDirectives: _withDirectives, Fragment: _Fragment, createElementBlock: _createElementBlock } = Vue

const _hoisted_1 = { class: "q-my-none q-mb-xl" }
const _hoisted_2 = ["textContent"]
const _hoisted_3 = { class: "row justify-center q-gutter-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { class: "text-subtitle1" }
const _hoisted_6 = ["textContent"]
const _hoisted_7 = { class: "col-auto" }
const _hoisted_8 = { class: "text-subtitle1" }
const _hoisted_9 = ["textContent"]
const _hoisted_10 = { class: "col-auto" }
const _hoisted_11 = { class: "text-subtitle1" }
const _hoisted_12 = ["textContent"]
const _hoisted_13 = { class: "col-auto" }
const _hoisted_14 = { class: "text-subtitle1" }
const _hoisted_15 = ["textContent"]
const _hoisted_16 = { class: "q-gutter-md" }
const _hoisted_17 = { class: "q-my-none" }
const _hoisted_18 = ["textContent"]
const _hoisted_19 = ["textContent"]
const _hoisted_20 = { class: "row q-mt-lg" }

return function render(_ctx, _cache) {
  const _component_center = _resolveComponent("center")
  const _component_q_badge = _resolveComponent("q-badge")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_card = _resolveComponent("q-card")
  const _component_qrcode_vue = _resolveComponent("qrcode-vue")
  const _component_q_responsive = _resolveComponent("q-responsive")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock(_Fragment, null, [
    _createVNode(_component_q_card, {
      class: "fixed-center q-pa-xl q-pl-xs",
      style: _normalizeStyle({ width: _ctx.$q.screen.lt.sm ? '100%' : '600px' })
    }, {
      default: _withCtx(() => [
        (!_ctx.satspot.closed)
          ? (_openBlock(), _createBlock(_component_q_card_section, {
              key: 0,
              class: "q-pa-none"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_center, null, {
                  default: _withCtx(() => [
                    _createElementVNode("h3", _hoisted_1, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.satspot.name)
                      }, null, 8 /* PROPS */, _hoisted_2)
                    ])
                  ]),
                  _: 1 /* STABLE */
                }),
                _createElementVNode("div", _hoisted_3, [
                  _createElementVNode("div", _hoisted_4, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_5, [
                          _cache[0] || (_cache[0] = _createTextVNode(" Closing date: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.satspot.closing_date)
                          }, null, 8 /* PROPS */, _hoisted_6)
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_7, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_8, [
                          _cache[1] || (_cache[1] = _createTextVNode(" Buy In: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.satspot.buy_in)
                          }, null, 8 /* PROPS */, _hoisted_9),
                          _cache[2] || (_cache[2] = _createTextVNode(" sats ", -1 /* CACHED */))
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_10, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_11, [
                          _cache[3] || (_cache[3] = _createTextVNode(" Registration fee: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.satspot.haircut)
                          }, null, 8 /* PROPS */, _hoisted_12),
                          _cache[4] || (_cache[4] = _createTextVNode(" % ", -1 /* CACHED */))
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ]),
                  _createElementVNode("div", _hoisted_13, [
                    _createVNode(_component_q_badge, {
                      outline: "",
                      size: "xl",
                      color: "secondary"
                    }, {
                      default: _withCtx(() => [
                        _createElementVNode("div", _hoisted_14, [
                          _cache[5] || (_cache[5] = _createTextVNode(" Current pot: ", -1 /* CACHED */)),
                          _createElementVNode("span", {
                            textContent: _toDisplayString(_ctx.pot)
                          }, null, 8 /* PROPS */, _hoisted_15)
                        ])
                      ]),
                      _: 1 /* STABLE */
                    })
                  ])
                ]),
                _createElementVNode("div", _hoisted_16, [
                  _createVNode(_component_q_input, {
                    label: "Your LNadress",
                    class: "q-mt-lg",
                    type: "text",
                    modelValue: _ctx.lnaddress,
                    "onUpdate:modelValue": $event => ((_ctx.lnaddress) = $event),
                    readonly: _ctx.saving || _ctx.qr.show,
                    onKeydown: _withKeys(_withModifiers(_ctx.joinGame, ["prevent"]), ["enter"]),
                    required: ""
                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "readonly", "onKeydown"]),
                  _createVNode(_component_q_btn, {
                    outline: "",
                    class: "q-mt-lg",
                    type: "button",
                    onClick: _ctx.joinGame,
                    loading: _ctx.saving
                  }, {
                    default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                      _createTextVNode("Join Satspot", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick", "loading"]),
                  _createVNode(_component_q_btn, {
                    class: "q-ml-lg q-mt-md",
                    unelevated: "",
                    dense: "",
                    size: "col-md-5",
                    icon: "link",
                    color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                    onClick: _ctx.copyText
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_tooltip, null, {
                        default: _withCtx(() => [...(_cache[7] || (_cache[7] = [
                          _createTextVNode("Copy satspot link", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["color", "onClick"]),
                  _createVNode(_component_q_btn, {
                    class: "q-ml-lg q-mt-md",
                    unelevated: "",
                    dense: "",
                    size: "col-md-5",
                    icon: "help",
                    color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5'
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_tooltip, null, {
                        default: _withCtx(() => [...(_cache[8] || (_cache[8] = [
                          _createTextVNode("This is a Satspot game. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("Paste in your LNaddress and pay the invoice to join. ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("On the closing date you might win the pot.🤞 ", -1 /* CACHED */),
                          _createElementVNode("br", null, null, -1 /* CACHED */),
                          _createTextVNode("(minus the registration fee)", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["color"])
                ])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true),
        (_ctx.satspot.closed && !_ctx.satspot.completed)
          ? (_openBlock(), _createBlock(_component_q_card_section, {
              key: 1,
              class: "text-h5"
            }, {
              default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                _createTextVNode("Game closed. Waiting for invoice settlement and payout.", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true),
        (_ctx.satspot.completed)
          ? (_openBlock(), _createBlock(_component_q_card_section, {
              key: 2,
              class: "q-pa-none"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_center, null, {
                  default: _withCtx(() => [
                    _cache[10] || (_cache[10] = _createElementVNode("h2", { class: "q-my-none" }, "Game Complete", -1 /* CACHED */)),
                    _createElementVNode("h5", _hoisted_17, [
                      _createElementVNode("span", {
                        textContent: _toDisplayString(_ctx.winner)
                      }, null, 8 /* PROPS */, _hoisted_18)
                    ]),
                    _createVNode(_component_q_icon, {
                      color: "teal",
                      name: "check",
                      size: "20em"
                    })
                  ]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["style"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.qr.show,
      "onUpdate:modelValue": $event => ((_ctx.qr.show) = $event),
      onBeforeHide: _ctx.unsubscribe,
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createVNode(_component_q_responsive, {
              ratio: 1,
              class: "q-mx-xl q-mb-md"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_qrcode_vue, {
                  value: _ctx.qr.payment_request,
                  size: 360,
                  margin: 3,
                  class: "rounded-borders"
                }, null, 8 /* PROPS */, ["value"])
              ]),
              _: 1 /* STABLE */
            }),
            _cache[13] || (_cache[13] = _createElementVNode("div", { class: "text-h6 q-mb-md" }, "Pay this invoice to join the game", -1 /* CACHED */)),
            _createElementVNode("div", {
              class: "text-body2",
              textContent: _toDisplayString(_ctx.qr.address)
            }, null, 8 /* PROPS */, _hoisted_19),
            _createElementVNode("div", _hoisted_20, [
              _createVNode(_component_q_btn, {
                outline: "",
                color: "grey",
                onClick: _ctx.copyInvoice
              }, {
                default: _withCtx(() => [...(_cache[11] || (_cache[11] = [
                  _createTextVNode("Copy URL", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["onClick"]),
              _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                flat: "",
                color: "grey",
                class: "q-ml-auto"
              }, {
                default: _withCtx(() => [...(_cache[12] || (_cache[12] = [
                  _createTextVNode("Close", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              })), [
                [_directive_close_popup]
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onBeforeHide"]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.paymentTick,
      "onUpdate:modelValue": $event => ((_ctx.paymentTick) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_icon, {
          name: "check",
          "transition-show": "fade",
          class: "text-light-green",
          size: "min(90vw, 40em)"
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ], 64 /* STABLE_FRAGMENT */))
}
})()
// Adapted from Satspot by arcbtc, (c) 2023 LNbits
const {connect, call, followTheme, request} = window.satpoolBridge
const notify = message => Quasar.Notify.create({type: 'positive', message})
const error = e =>
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'Request failed'
  })
const format = (row, pattern) => ({
  ...row,
  closing_date: Quasar.date.formatDate(
    new Date(row.closing_date * 1000),
    pattern
  )
})
const admin = {
  render: adminView,
  data() {
    return {
      satspots: [],
      wallets: [],
      saving: false,
      players: {
        show: false,
        data: []
      },
      satspotsTable: {
        columns: [
          {name: 'id', align: 'left', label: 'ID', field: 'id'},
          {name: 'name', align: 'left', label: 'Name', field: 'name'},
          {
            name: 'closing_date',
            align: 'right',
            label: 'Closing Date',
            field: 'closing_date'
          },
          {
            name: 'buy_in',
            align: 'left',
            label: 'buy_in',
            field: 'buy_in'
          },
          {
            name: 'haircut',
            align: 'left',
            label: 'haircut',
            field: 'haircut'
          },
          {
            name: 'completed',
            align: 'left',
            label: 'completed',
            field: 'completed'
          }
        ],
        pagination: {
          rowsPerPage: 10
        }
      },
      formDialogSatspot: {
        show: false,
        fixedAmount: true,
        data: {
          name: '',
          haircut: 0,
          buy_in: 1000,
          wallet: null
        }
      }
    }
  },
  async mounted() {
    this.wallets = await call('/wallets')
    await this.refresh()
  },
  methods: {
    open(url) {
      return request({action: 'navigation.open_new_tab', url})
    },
    async refresh() {
      this.satspots = (await call('/pools')).map(row =>
        format(row, 'YYYY-MM-DD HH:mm:ss')
      )
    },
    exportCSV() {
      const cols = this.satspotsTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'satpool.csv',
        columns: cols.map(c => c.label),
        rows: this.satspots.map(row => cols.map(c => row[c.field]))
      })
    },
    closeFormDialog() {
      this.formDialogSatspot.data = {
        name: '',
        haircut: 0,
        buy_in: 1000,
        wallet: null
      }
    },
    openPlayers(row) {
      this.players = {
        show: true,
        id: row.id,
        wallet: row.wallet,
        data: row.players,
        draw: row.state.drawn
      }
    },
    stage(value) {
      return typeof value === 'string'
        ? value
        : Object.keys(value)[0] + ' ' + Object.values(value)[0].hash
    },
    async reconcile() {
      await call('/pools/' + this.players.id + '/reconcile', 'POST', {})
      this.players.show = false
      await this.refresh()
    },
    async grant(wallet, forcePrompt = false) {
      const response = await request({
        action: 'permissions.request_background_payment',
        forcePrompt,
        grant: {
          walletId: wallet,
          maxAmount: this.formDialogSatspot.data.buy_in,
          destinationPolicy: 'external_allowed'
        }
      })
      if (
        !response.approved ||
        response.grant.destination_policy !== 'external_allowed'
      )
        throw new Error(
          'Approve external payouts for this wallet before creating a pool.'
        )
    },
    async createGame() {
      if (this.saving) return
      const data = {...this.formDialogSatspot.data}
      data.closing_date = Math.floor(
        new Date(data.closing_date.replace(' ', 'T')).getTime() / 1000
      )
      if (!(data.closing_date > Date.now() / 1000))
        throw new Error('Choose a future date and time.')
      this.saving = true
      try {
        await this.grant(data.wallet)
        await call('/pools', 'POST', data)
        this.formDialogSatspot.show = false
        await this.refresh()
      } finally {
        this.saving = false
      }
    },
    deleteSatspot(id) {
      Quasar.Dialog.create({
        message: 'Are you sure you want to delete this satspot?',
        cancel: true
      }).onOk(async () => {
        try {
          await call('/pools/' + id, 'DELETE')
          await this.refresh()
        } catch (e) {
          error(e)
        }
      })
    }
  }
}

function game(pool, port) {
  const id = pool.id
  let timer, refresh
  return {
    render: publicView,
    data() {
      return {
        satspot: format(pool, 'YYYY-MM-DD HH:mm'),
        qr: {show: false},
        paymentTick: false,
        lnaddress: '',
        saving: false
      }
    },
    computed: {
      winner() {
        return this.satspot.winner === 'No players'
          ? 'No players'
          : 'Winner: ' + this.satspot.winner
      },
      pot() {
        return this.satspot.pot.toFixed(1)
      }
    },
    mounted() {
      port.addEventListener('message', this.payment)
      refresh = setInterval(() => this.refresh().catch(error), 30000)
    },
    beforeUnmount() {
      port.removeEventListener('message', this.payment)
      clearInterval(refresh)
      this.unsubscribe()
    },
    methods: {
      async refresh() {
        this.satspot = format(await call('/pools/' + id), 'YYYY-MM-DD HH:mm')
      },
      async joinGame() {
        if (this.saving || this.qr.show || this.satspot.closed) return
        // Match the exact address normalization used when saving the ticket.
        const address = this.lnaddress
          .trim()
          .replace(/[A-Z]/g, c => c.toLowerCase())
        this.saving = true
        try {
          const data = await call('/join', 'POST', {
            pool: id,
            ln_address: address
          })
          this.qr = {...data, address, show: true, checking: false}
          timer = setInterval(this.check, 3000)
          await request({
            action: 'payment.subscribe',
            subscriptionId: data.payment_hash,
            paymentHash: data.payment_hash
          })
        } finally {
          this.saving = false
        }
      },
      payment({data}) {
        if (
          data?.type === 'lnbits-extension:event' &&
          data.event === 'payment.settled' &&
          data.paymentHash === this.qr.payment_hash
        )
          this.check()
      },
      unsubscribe() {
        clearInterval(timer)
        if (!this.qr.payment_hash) return
        return request({
          action: 'payment.unsubscribe',
          subscriptionId: this.qr.payment_hash
        })
      },
      async check() {
        const ticket = this.qr
        if (ticket.checking || !ticket.show) return
        ticket.checking = true
        try {
          const status = await call('/status/' + id + '/' + ticket.payment_hash)
          if (!ticket.show || ticket !== this.qr) return
          if (status.paid) {
            this.qr.show = false
            this.paymentTick = true
            this.lnaddress = ''
            notify('Invoice paid, you joined the game!')
            await this.refresh()
          } else if (status.failed) {
            this.qr.show = false
            error(new Error('Payment failed or expired.'))
          }
        } catch (e) {
          if (ticket.show && ticket === this.qr) error(e)
        } finally {
          ticket.checking = false
        }
      },
      async copyText() {
        await Quasar.copyToClipboard(location.origin + '/ext/satpool/' + id)
        notify('Copied satspot link to clipboard!')
      },
      async copyInvoice() {
        await Quasar.copyToClipboard(this.qr.payment_request)
        notify('Invoice URL copied to clipboard!')
      }
    }
  }
}

async function start() {
  const context = await request({action: 'context'})
  const page = context.public
    ? game(await call('/pools/' + context.routeParams.pool), await connect())
    : admin
  const app = Vue.createApp(page)
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.component('qrcode-vue', QrcodeVue.default)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#satpool')
}
start().catch(e => {
  document.querySelector('#satpool').textContent = e.message
})
