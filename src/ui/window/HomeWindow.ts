import {WidgetFactory} from "../components/WidgetFactory";
import {BaseWindow} from "./BaseWindow";
import {MaxGuestService} from "../../service/MaxGuestService";


export class HomeWindow extends BaseWindow {

    override build(): WindowDesc {
        const width = 220;
        const height = 150;
        const service = MaxGuestService.getInstance();
        const isEnabled = service.getIsEnabled();

        return {
            title: "Home",
            classification: this.windowTag,
            width,
            height,
            minWidth: width,
            maxWidth: width,
            minHeight: height,
            maxHeight: height,
            colours: [1, 1],
            widgets: [
                WidgetFactory.label(10, 20, 200, 14, "Max amount of allowed guests:"),

                WidgetFactory.textbox(
                    10,
                    35,
                    100, // TextBox behoudt 100 breedte
                    20,  // TextBox behoudt 20 hoogte
                    "input_max_guests",
                    "enter max guests limit here",
                    service.getMaxGuests().toString(),
                    (text: string) => {
                        const val = parseInt(text);
                        if (!isNaN(val)) {
                            service.setMaxGuests(val);
                        }
                    }
                ),

                WidgetFactory.label(10, 65, 200, 14, "Status Plugin:"),

                WidgetFactory.button(
                    10,
                    80,
                    30,
                    30,
                    isEnabled ? "rct1_open_on" : "rct1_close_on",
                    '',
                    "btn_toggle_plugin",
                    isEnabled,
                    'press to toggle plugin',
                    () => {
                        const newState = !service.getIsEnabled();
                        service.setPluginEnabled(newState);

                        const widget = this.window?.findWidget<ButtonWidget>("btn_toggle_plugin");
                        if (widget) {
                            widget.image = newState ? "rct1_open_on" : "rct1_close_on";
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