import { Descriptions, Modal } from "antd";
import DescriptionsItem from "antd/es/descriptions/Item";
import { formatMoney } from "../../data/index";

export default function QuoteViewOnly({ open, onClose, info }) {
  return (
    <Modal
      header={null}
      closable={true}
      open={open}
      onCancel={onClose}
      className="custom-modal"
      footer={null}
      width={"auto"}
    >
      <div>
        <Descriptions title={`Quote`} bordered className="custom-desc">
          <DescriptionsItem label={`Sum Insured`}>
            {formatMoney(info?.sumInsured)}
          </DescriptionsItem>
          <DescriptionsItem label={`Basic Prem. (${info?.rate}%)`}>
            {formatMoney(info?.basicPremium)}
          </DescriptionsItem>
          <DescriptionsItem label={`NCD (${info?.ncd}%)`}>
            {formatMoney(info?.ncdAmount)}
          </DescriptionsItem>
          <DescriptionsItem label={`Staff Disc. (${info?.staffDiscount}%)`}>
            {formatMoney(info?.staffAmount)}
          </DescriptionsItem>
          <DescriptionsItem label={`Fleet Disc. (${info?.fleet}%)`}>
            {formatMoney(info?.fleetAmount)}
          </DescriptionsItem>
          <DescriptionsItem label="No Of Days">{info?.period}</DescriptionsItem>
          <DescriptionsItem label="Premium (Applicable)">
            {formatMoney(info?.premium)}
          </DescriptionsItem>
          <DescriptionsItem label="Premium (Bought)">
            {formatMoney(info?.premiumBought)}
          </DescriptionsItem>
          <DescriptionsItem label={`TTPDL (${info?.ttpd})`}>
            {formatMoney(info?.ttpdAmount)}
          </DescriptionsItem>
        </Descriptions>
      </div>
    </Modal>
  );
}
