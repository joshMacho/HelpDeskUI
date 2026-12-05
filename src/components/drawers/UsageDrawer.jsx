import UsageForm from "../forms/UsageForm";
import DrawerView from "./DrawerView";

export default function UsageDrawer({
  open,
  onClose,
  isEdit,
  info,
  onSuccess,
}) {
  return (
    <DrawerView title={`Cover`} open={open} close={onClose} placement={"right"}>
      <UsageForm isEdit={isEdit} info={info} onSuccess={onSuccess} />
    </DrawerView>
  );
}
