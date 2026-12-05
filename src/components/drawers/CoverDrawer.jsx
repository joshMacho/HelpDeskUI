import CoverForm from "../forms/CoverForm";
import DrawerView from "./DrawerView";

export default function CoverDrawer({
  open,
  onClose,
  isEdit,
  info,
  onSuccess,
}) {
  return (
    <DrawerView title={`Cover`} open={open} close={onClose} placement={"right"}>
      <CoverForm isEdit={isEdit} info={info} onSuccess={onSuccess} />
    </DrawerView>
  );
}
