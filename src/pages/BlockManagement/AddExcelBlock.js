import React from "react";
import BlockBulkUpload from "./BlockBulkUpload/BlockBulkUpload";

const AddExcelBlock = () => {

    return (
        <section>
            <>
                <div className="file-upload-container">
                    <BlockBulkUpload />
                </div>
            </>
        </section>
    );
};

export default AddExcelBlock;