import {WidgetFactory} from "../components/WidgetFactory";
import {BaseWindow} from "./BaseWindow";
import {MaxGuestService} from "../../service/MaxGuestService";


export class HomeWindow extends BaseWindow {

    override build(): WindowDesc {
        const width = 420;
        const height = 260;
        const service = MaxGuestService.getInstance();
        const isEnabled = service.getIsEnabled();

        return {
            title: "Home",
            classification: this.windowTag,
            width,
            height,
            minWidth: 300,
            minHeight: 200,
            colours: [1, 1],
            widgets: [
                WidgetFactory.label(10, 20, 200, 14, "Max amount of allowed guests:"),

                WidgetFactory.textbox(
                    10,
                    35,
                    100,
                    20,
                    "input_max_guests",
                    "enter max guests limit here",
                    (text: string) => {
                        const val = parseInt(text);
                        if (!isNaN(val)) {
                            service.setMaxGuests(val);
                        }
                    }
                ),

                WidgetFactory.label(10, 70, 200, 14, "Status Plugin:"),

                WidgetFactory.button(
                    10,
                    85,
                    150,
                    30,
                    -1,
                    isEnabled ? "STOP Plugin" : "START Plugin",
                    "btn_toggle_plugin",
                    "click to toggle plugin",
                    () => {
                        const newState = !service.getIsEnabled();
                        service.setPluginEnabled(newState);

                        const widget = this.window?.findWidget<ButtonWidget>("btn_toggle_plugin");
                        if (widget) {
                            widget.text = newState ? "STOP Plugin" : "START Plugin";
                            widget.isPressed = newState;
                        }
                    }
                )
            ],
            onClose: (): void => {
                this.window = undefined;
            }
        };
    }
}
