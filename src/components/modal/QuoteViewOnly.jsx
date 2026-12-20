import { Descriptions, Modal } from "antd";
import DescriptionsItem from "antd/es/descriptions/Item";
import { formatMoney } from "../../data/index";

export default function QuoteViewOnly({ open, onClose, info }) {
  // check if currency is not GHC
  const isForeign = info?.currency !== "GHC";
  const currency = info?.currency;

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
          {isForeign && (
            <DescriptionsItem label={`Sum Insured (${currency})`}>
              {formatMoney(info?.sumInsuredF)}
            </DescriptionsItem>
          )}
          <DescriptionsItem label={`Sum Insured (GHC)`}>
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
          <DescriptionsItem label="Premium GHC (Applicable)">
            {formatMoney(info?.premium)}
          </DescriptionsItem>
          <DescriptionsItem label="Premium GHC (Bought)">
            {formatMoney(info?.premiumBought)}
          </DescriptionsItem>
          <DescriptionsItem label={`TTPDL (${info?.ttpd})`}>
            {formatMoney(info?.ttpdAmount)}
          </DescriptionsItem>
        </Descriptions>

        {isForeign && (
          <Descriptions title={null} bordered className="custom-desc gap">
            <DescriptionsItem label={`Premium ${currency} (Applicable)`}>
              {formatMoney(info?.premiumF)}
            </DescriptionsItem>
            <DescriptionsItem label={`Premium ${currency} (Bought)`}>
              {formatMoney(info?.premiumBoughtF)}
            </DescriptionsItem>
          </Descriptions>
        )}
      </div>
    </Modal>
  );
}
