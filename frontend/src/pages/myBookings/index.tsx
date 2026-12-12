import React, { memo } from "react";
import { strings } from "@/config";

type MyBookingsScreenProps = {};

const MyBookingsScreen: React.FC<MyBookingsScreenProps> = memo((_props) => {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.022em] text-[var(--label)]">
          {strings.pages.bookingsTitle}
        </h1>
        <p className="mt-1 text-[15px] text-[var(--label-2)]">
          {strings.pages.bookingsSubtitle}
        </p>
      </div>
    </section>
  );
});

export default MyBookingsScreen;
