package lab.shipping;

import java.math.BigDecimal;

public final class ExpressShipping implements ShippingRule {
    @Override
    public BigDecimal costFor(BigDecimal orderSubtotal) {

        return new BigDecimal("120.00");
    }
}
