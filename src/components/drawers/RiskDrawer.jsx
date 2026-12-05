import RiskForm from "../forms/RiskForm";
import DrawerView from "./DrawerView";

export default function RiskDrawer({ open, onClose, isEdit, info, onSuccess }) {
  return (
    <DrawerView
      title={`Risk Types`}
      open={open}
      close={onClose}
      placement={"right"}
    >
      <RiskForm isEdit={isEdit} info={info} onSuccess={onSuccess} />
    </DrawerView>
  );
}
